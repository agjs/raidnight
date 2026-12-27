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
  raidId: string | null;
}

export interface IOAuthStateInput {
  state: string;
  timeZone: string;
  invite: string;
  raid: string;
}

const RAID_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** The raid a sign-in was started from. It comes from the address bar, so anything but a raid id is nothing. */
export function raidIdOf(value: string | null | undefined): string | null {
  return hasText(value) && RAID_ID.test(value) ? value.toLowerCase() : null;
}

/** The sign-in state the browser carries to the callback: the state, the time zone, the invite code and the raid. */
export function oauthStateCookieOf(input: IOAuthStateInput): string {
  const parts = [
    input.state,
    encodeURIComponent(input.timeZone),
    encodeURIComponent(input.invite),
    raidIdOf(input.raid) ?? "",
  ];

  return `${OAUTH_STATE}=${parts.join("|")}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${OAUTH_STATE_SECONDS}`;
}

/** Reads the cookie written by oauthStateCookieOf. Missing parts take the defaults a first sign-in uses. */
export function parseOAuthState(saved: string): IOAuthStateCookie {
  const [state, rawTimeZone = "UTC", rawInvite = "", rawRaid = ""] =
    saved.split("|");
  const invite = decodeURIComponent(rawInvite);

  return {
    state: state ?? "",
    timeZone: decodeURIComponent(rawTimeZone),
    invite: invite === "" ? null : invite,
    raidId: raidIdOf(rawRaid),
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
