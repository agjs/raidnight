import { OAUTH_STATE } from "./auth.constants";

export const OAUTH_STATE_SECONDS = 600;

/** A value that is present and not empty. */
export function hasText(value: string | null | undefined): value is string {
  return value !== undefined && value !== null && value !== "";
}

export interface IOAuthStateCookie {
  state: string;
  timeZone: string;
  invite: string | null;
}

/** The sign-in state the browser carries to the callback: the state, the time zone and the invite code. */
export function oauthStateCookieOf(
  state: string,
  timeZone: string,
  invite: string
): string {
  return `${OAUTH_STATE}=${state}|${encodeURIComponent(timeZone)}|${encodeURIComponent(invite)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${OAUTH_STATE_SECONDS}`;
}

/** Reads the cookie written by oauthStateCookieOf. Missing parts take the defaults a first sign-in uses. */
export function parseOAuthState(saved: string): IOAuthStateCookie {
  const [state, rawTimeZone = "UTC", rawInvite = ""] = saved.split("|");
  const invite = decodeURIComponent(rawInvite);

  return {
    state: state ?? "",
    timeZone: decodeURIComponent(rawTimeZone),
    invite: invite === "" ? null : invite,
  };
}

// A real 302. Setting `set.redirect` answered 200 with an empty body, so the browser stayed on the API address.
export function redirectTo(location: string, cookie?: string): Response {
  const headers = new Headers({ location });

  if (hasText(cookie)) {
    headers.append("set-cookie", cookie);
  }

  return new Response(null, { status: 302, headers });
}
