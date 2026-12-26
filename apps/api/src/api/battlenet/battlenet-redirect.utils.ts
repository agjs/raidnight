import { env } from "../../config/env";
import { hasText } from "../../clients/http/values.utils";

export const STATE_COOKIE = "rp_bnet";

// Where the player goes back to: a page inside the app, never another site.
export const SAFE_BACK = /^\/(c\/[a-z0-9-]+\/)?[a-z0-9/-]*$/;

export const CLEAR_STATE_COOKIE = `${STATE_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;

/** Where Blizzard sends the player back: the same host the Discord sign-in uses, so cookies are on one name. */
export function home(): URL | null {
  const base = [env.DISCORD_REDIRECT_URI, env.PUBLIC_URL].find(hasText);

  return base === undefined ? null : new URL(base);
}

export function redirectTo(location: string, cookie?: string): Response {
  const headers = new Headers({ location });

  if (hasText(cookie)) {
    headers.append("set-cookie", cookie);
  }

  return new Response(null, { status: 302, headers });
}

// The state and the page to return to, kept in a short-lived cookie until the callback.
export function stateCookie(state: string, back: string): string {
  return `${STATE_COOKIE}=${state}|${encodeURIComponent(back)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600`;
}

// Pure: Blizzard's authorize page for this sign-in.
export function authorizeUrl(
  clientId: string,
  origin: string,
  state: string
): string {
  const url = new URL("https://oauth.battle.net/authorize");

  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", blizzardRedirectUri(origin));
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "wow.profile");
  url.searchParams.set("state", state);

  return url.toString();
}

// The address Blizzard sends the player back to. It must match the one the sign-in was started with.
export function blizzardRedirectUri(origin: string): string {
  return `${origin}/api/auth/battlenet/callback`;
}
