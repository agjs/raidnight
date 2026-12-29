import { Elysia, t } from "elysia";
import { OAUTH_STATE } from "./auth.constants";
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
import {
  devUserOf,
  landingAfterSignIn,
  signInWithDiscord,
} from "./auth.service";
import {
  discordAuthorizeUrl,
  hasText,
  oauthStateCookieOf,
  parseOAuthState,
  redirectTo,
} from "./auth.utils";
import {
  discordSignInIsConfigured,
  recordJoinFailure,
  recordReconnectTried,
} from "../reach";
import { env, isProduction } from "../../config/env";
import { homeServerConfig } from "../../config/integrations";
import { JOIN_FAILURE } from "../../lib/reach/reach.constants";
import { nowMs } from "../../lib/time/now";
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

/*
 * The player said no on Discord's consent page, or Discord sent no code. Someone who is signed in already stays
 * signed in and goes back to their page; with a home server the "no" is kept, so the site stops sending them.
 */
async function afterNoCode(
  viewerId: string | undefined,
  back: string | null
): Promise<Response> {
  if (viewerId !== undefined && homeServerConfig() !== null) {
    await recordJoinFailure(viewerId, JOIN_FAILURE.declined);
  }

  return redirectTo(viewerId === undefined ? "/" : (back ?? "/"));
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
      discord: discordSignInIsConfigured(),
      homeServer: homeServerConfig() !== null,
    }),
    {
      response: { 200: MethodsResponse },
      detail: { tags: [TAG] },
    }
  )
  .get(
    "/auth/discord/login",
    // Public on purpose: this is how anyone signs in. A member who is signed in already is only noted, not needed.
    async (context) => {
      const { query, request } = context;
      const member = context.viewer ?? null;

      if (!discordSignInIsConfigured()) {
        throw ApiErrors.serviceUnavailable("Discord sign-in is not configured");
      }

      const here = new URL(request.url);
      const home = new URL(env.DISCORD_REDIRECT_URI);

      if (requestedHostOf(request, here.host) !== home.host) {
        return redirectTo(`${home.origin}${here.pathname}${here.search}`);
      }

      const state = crypto.randomUUID();
      // the invite code and the raid travel with the sign-in, like the time zone; both are checked again at the callback
      const cookie = oauthStateCookieOf({
        state,
        timeZone: query.tz ?? "UTC",
        invite: query.invite ?? "",
        raid: query.raid ?? "",
        back: query.back ?? "",
      });

      // a member going to Discord to be added to the home server: the site does not send them again for some days
      if (member !== null && homeServerConfig() !== null) {
        await recordReconnectTried(member.id, nowMs());
      }

      return redirectTo(
        discordAuthorizeUrl({
          clientId: env.DISCORD_CLIENT_ID,
          redirectUri: env.DISCORD_REDIRECT_URI,
          state,
          homeServer: homeServerConfig() !== null,
        }),
        cookie
      );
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
    // Public on purpose: Discord sends everyone back here, signed in or not.
    async (context) => {
      const { query, request } = context;
      const saved = cookieValue(request, OAUTH_STATE);

      if (!hasText(saved)) {
        throw ApiErrors.badRequest("sign-in state does not match");
      }

      const savedState = parseOAuthState(saved);

      if (savedState.state !== query.state) {
        throw ApiErrors.badRequest("sign-in state does not match");
      }

      if (!hasText(query.code)) {
        return afterNoCode(context.viewer?.id, savedState.back);
      }

      const admitted = await signInWithDiscord(
        query.code,
        savedState.timeZone,
        savedState.invite
      );
      const session = await createSession(admitted.userId);

      return redirectTo(
        await landingAfterSignIn(admitted, savedState.raidId, savedState.back),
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
