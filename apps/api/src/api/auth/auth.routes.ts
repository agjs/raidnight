import { Elysia, t } from "elysia";
import { DISCORD_AUTHORIZE_URL, OAUTH_STATE } from "./auth.constants";
import {
  CallbackQuery,
  DevSignInBody,
  DevSignInResponse,
  ErrorBody,
  LoginQuery,
  MethodsResponse,
  OkResponse,
  SessionResponse,
} from "./auth.schemas";
import { devUserOf, signInWithDiscord } from "./auth.service";
import {
  hasText,
  oauthStateCookieOf,
  parseOAuthState,
  redirectTo,
} from "./auth.utils";
import { env, isProduction } from "../../config/env";
import { ApiErrors } from "../../lib/errors";
import { SESSION_COOKIE } from "../../middleware/viewer.constants";
import {
  createSession,
  endSession,
  cookieValue,
  viewerPlugin,
} from "../../middleware/viewer";

const TAG = "Auth";

const sessionCookieFor = (token: string, maxAge: number) =>
  `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${isProduction ? "; Secure" : ""}`;

const clearedSessionCookie = `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;

function discordIsConfigured(): boolean {
  return hasText(env.DISCORD_CLIENT_ID) && hasText(env.DISCORD_REDIRECT_URI);
}

/*
 * Discord sends the player back to the host in DISCORD_REDIRECT_URI. The state cookie must be set on that same
 * host, so a sign-in started on another name for this server (127.0.0.1 for localhost) restarts there first.
 */
function requestedHostOf(request: Request, fallbackHost: string): string {
  return (
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    fallbackHost
  );
}

function discordAuthorizeUrl(state: string): string {
  const url = new URL(DISCORD_AUTHORIZE_URL);

  url.searchParams.set("client_id", env.DISCORD_CLIENT_ID);
  url.searchParams.set("redirect_uri", env.DISCORD_REDIRECT_URI);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "identify");
  url.searchParams.set("state", state);

  return url.toString();
}

export const sessionRoutes = new Elysia({
  name: "sessionRoutes",
  prefix: "/api",
})
  .use(viewerPlugin)
  .get(
    "/session",
    // Public on purpose: anyone may ask who is signed in, and the answer may be nobody.
    (context) => ({
      user: context.viewer ?? null,
    }),
    {
      response: { 200: SessionResponse },
      detail: { tags: [TAG] },
    }
  )
  .post(
    "/auth/sign-out",
    async ({ request, set }) => {
      const token = cookieValue(request, SESSION_COOKIE);

      if (hasText(token)) {
        await endSession(token);
      }

      set.headers["set-cookie"] = clearedSessionCookie;

      return { ok: true as const };
    },
    {
      response: { 200: OkResponse },
      detail: { tags: [TAG] },
    }
  )
  // Public: whether Discord sign-in is set up, so the sign-in page can offer it next to development sign-in.
  .get(
    "/auth/methods",
    () => ({
      discord: discordIsConfigured(),
    }),
    {
      response: { 200: MethodsResponse },
      detail: { tags: [TAG] },
    }
  )
  .get(
    "/auth/discord/login",
    ({ query, request }) => {
      if (!discordIsConfigured()) {
        throw ApiErrors.serviceUnavailable("Discord sign-in is not configured");
      }

      const here = new URL(request.url);
      const home = new URL(env.DISCORD_REDIRECT_URI);

      if (requestedHostOf(request, here.host) !== home.host) {
        return redirectTo(`${home.origin}${here.pathname}${here.search}`);
      }

      const state = crypto.randomUUID();
      // the invite code travels with the sign-in, like the time zone; it is checked again at the callback
      const cookie = oauthStateCookieOf(
        state,
        query.tz ?? "UTC",
        query.invite ?? ""
      );

      return redirectTo(discordAuthorizeUrl(state), cookie);
    },
    {
      query: LoginQuery,
      response: {
        302: t.Void(),
        503: ErrorBody,
      },
      detail: { tags: [TAG] },
    }
  )
  .get(
    "/auth/discord/callback",
    async ({ query, request }) => {
      const saved = cookieValue(request, OAUTH_STATE);

      if (!hasText(saved)) {
        throw ApiErrors.badRequest("sign-in state does not match");
      }

      const savedState = parseOAuthState(saved);

      if (savedState.state !== query.state) {
        throw ApiErrors.badRequest("sign-in state does not match");
      }

      const admitted = await signInWithDiscord(
        query.code,
        savedState.timeZone,
        savedState.invite
      );
      const session = await createSession(admitted.userId);

      // an invite link lands in its community; otherwise the start page shows the person's communities
      return redirectTo(
        hasText(admitted.joinedSlug)
          ? `/c/${encodeURIComponent(admitted.joinedSlug)}`
          : "/",
        sessionCookieFor(session.token, session.maxAge)
      );
    },
    {
      query: CallbackQuery,
      response: {
        302: t.Void(),
        400: ErrorBody,
        502: ErrorBody,
      },
      detail: { tags: [TAG] },
    }
  );

if (!isProduction) {
  sessionRoutes.post(
    "/dev/sign-in",
    async ({ body, set }) => {
      const user = await devUserOf(body.userId);
      const session = await createSession(user.id);

      set.headers["set-cookie"] = sessionCookieFor(
        session.token,
        session.maxAge
      );

      return { user: { id: user.id, displayName: user.displayName } };
    },
    {
      body: DevSignInBody,
      response: { 200: DevSignInResponse, 404: ErrorBody },
      detail: { tags: [TAG] },
    }
  );
}
