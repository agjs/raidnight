import { Elysia } from "elysia";
import {
  ACCOUNT_CHARACTERS_RESPONSE,
  AVAILABLE_RESPONSE,
  BACK_QUERY,
  BATTLENET_ERRORS,
  CALLBACK_QUERY,
} from "./battlenet.schemas";
import { linkBattlenet } from "./battlenet.service";
import { accountCharacters, rememberAccount } from "./battlenet.utils";
import { exchangeCode, readAccountAnswers } from "./battlenet-oauth.service";
import {
  authorizeUrl,
  CLEAR_STATE_COOKIE,
  home,
  redirectTo,
  SAFE_BACK,
  stateCookie,
  STATE_COOKIE,
} from "./battlenet-redirect.utils";
import { blizzardConfig } from "../../config/integrations";
import { hasText } from "../../clients/http/values.utils";
import { ApiErrors, isHttpError } from "../../lib/errors";
import {
  cookieValue,
  requireUser,
  viewerPlugin,
} from "../../middleware/viewer";

const NOT_CONFIGURED = "Battle.net sign-in is not configured";

export const battlenetRoutes = new Elysia({
  name: "battlenetRoutes",
  prefix: "/api",
})
  .use(viewerPlugin)
  // Public: whether Battle.net linking is set up, so the page can offer it.
  .get("/auth/battlenet", () => ({ available: blizzardConfig() !== null }), {
    response: { 200: AVAILABLE_RESPONSE },
    detail: { tags: ["Profile"] },
  })
  // Sign-in routes are plain chains, as in BoringStack's public routes: each one asks for the signed-in user itself.
  .get(
    "/auth/battlenet/login",
    ({ query, request, ...context }) => {
      requireUser(context.viewer);
      const cfg = blizzardConfig();
      const base = home();

      if (!cfg || !base) {
        throw ApiErrors.serviceUnavailable(NOT_CONFIGURED);
      }

      const here = new URL(request.url);
      const asked =
        request.headers.get("x-forwarded-host") ??
        request.headers.get("host") ??
        here.host;

      if (asked !== base.host) {
        return redirectTo(`${base.origin}${here.pathname}${here.search}`);
      }

      const back =
        query.back !== undefined && SAFE_BACK.test(query.back)
          ? query.back
          : "/";
      const state = crypto.randomUUID();

      return redirectTo(
        authorizeUrl(cfg.clientId, base.origin, state),
        stateCookie(state, back)
      );
    },
    {
      query: BACK_QUERY,
      response: { ...BATTLENET_ERRORS },
      detail: { tags: ["Profile"] },
    }
  )
  // Right after a Battle.net sign-in: the characters on the account, for the setup form to offer.
  .get(
    "/auth/battlenet/characters",
    (context) => accountCharacters(requireUser(context.viewer).id),
    {
      response: { 200: ACCOUNT_CHARACTERS_RESPONSE, ...BATTLENET_ERRORS },
      detail: { tags: ["Profile"] },
    }
  )
  .get(
    "/auth/battlenet/callback",
    async ({ query, request, ...context }) => {
      const user = requireUser(context.viewer);
      const cfg = blizzardConfig();
      const base = home();

      if (!cfg || !base) {
        throw ApiErrors.serviceUnavailable(NOT_CONFIGURED);
      }

      const [state, backSaved] = (
        cookieValue(request, STATE_COOKIE) ?? ""
      ).split("|");

      if (!hasText(state) || state !== query.state) {
        throw ApiErrors.badRequest("sign-in state does not match");
      }

      const backRaw = decodeURIComponent(backSaved ?? "/");
      const back = SAFE_BACK.test(backRaw) ? backRaw : "/";
      const done = (params: Record<string, string>) =>
        redirectTo(
          `${back}?${new URLSearchParams(params)}`,
          CLEAR_STATE_COOKIE
        );

      // the player pressed "Cancel" at Blizzard
      if (query.code === undefined || query.code === "") {
        return done({ battlenet: "cancelled" });
      }

      const token = await exchangeCode(
        cfg.clientId,
        cfg.clientSecret,
        base.origin,
        query.code
      );

      if (token === null) {
        return done({ battlenet: "failed" });
      }

      const answers = await readAccountAnswers(token);

      if (answers.size === 0) {
        return done({ battlenet: "failed" });
      }

      rememberAccount(user.id, answers);

      try {
        const result = await linkBattlenet(user.id, answers);

        return done({
          battlenet: "linked",
          verified: String(result.verified.length),
          missing: String(result.notOnAccount.length),
        });
      } catch (err) {
        if (isHttpError(err) && err.status === 409) {
          return done({ battlenet: "taken" });
        }

        throw err;
      }
    },
    {
      query: CALLBACK_QUERY,
      response: { ...BATTLENET_ERRORS },
      detail: { tags: ["Profile"] },
    }
  );
