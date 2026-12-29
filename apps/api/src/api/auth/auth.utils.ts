import {
  DISCORD_AUTHORIZE_URL,
  OAUTH_STATE,
  SCOPE_IDENTIFY,
  SCOPE_JOIN_SERVERS,
} from "./auth.constants";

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
  // the page of the site the player was on when they were sent to Discord, to come back to
  back: string | null;
}

export interface IOAuthStateInput {
  state: string;
  timeZone: string;
  invite: string;
  raid: string;
  back: string;
}

export interface IAuthorizeInput {
  clientId: string;
  redirectUri: string;
  state: string;
  // the server has a home Discord server, so Discord is also asked to let it add the player there
  homeServer: boolean;
}

const RAID_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** The raid a sign-in was started from. It comes from the address bar, so anything but a raid id is nothing. */
export function raidIdOf(value: string | null | undefined): string | null {
  return hasText(value) && RAID_ID.test(value) ? value.toLowerCase() : null;
}

/*
 * Where the player goes back to: a page inside the app, never another site. A path of letters, digits, "-" and "_"
 * (an invite code has capitals and "_"), then an optional query of plain names and values. No scheme, no host, no
 * "//", no backslash, no ":" and no "@" can pass, and no "." in the path, so the browser can only read it as an address on this site.
 */
const SAFE_BACK =
  /^\/(?:[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\/?)?(?:\?[A-Za-z0-9_=&%.-]*)?$/;

// The server's own addresses are not pages: going "back" to one would start a sign-in again or show raw data.
const NOT_A_PAGE = /^\/api(?:[/?]|$)/;

/** The page a sign-in returns to. It comes from the address bar, so anything but a path of the site is nothing. */
export function backPathOf(value: string | null | undefined): string | null {
  return hasText(value) && SAFE_BACK.test(value) && !NOT_A_PAGE.test(value)
    ? value
    : null;
}

/*
 * Discord's consent page for this sign-in. It always asks for the player's name (identify); with a home server
 * it also asks to add them to servers (guilds.join). Scopes are separated by %20, as Discord's documentation
 * writes them.
 */
export function discordAuthorizeUrl(input: IAuthorizeInput): string {
  const url = new URL(DISCORD_AUTHORIZE_URL);
  const scopes = input.homeServer
    ? [SCOPE_IDENTIFY, SCOPE_JOIN_SERVERS]
    : [SCOPE_IDENTIFY];

  url.searchParams.set("client_id", input.clientId);
  url.searchParams.set("redirect_uri", input.redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", scopes.join(" "));
  url.searchParams.set("state", input.state);

  return url.toString().replaceAll("+", "%20");
}

/*
 * The sign-in state the browser carries to the callback: the state, the time zone, the invite code, the raid and
 * the page to come back to.
 */
export function oauthStateCookieOf(input: IOAuthStateInput): string {
  const parts = [
    input.state,
    encodeURIComponent(input.timeZone),
    encodeURIComponent(input.invite),
    raidIdOf(input.raid) ?? "",
    encodeURIComponent(backPathOf(input.back) ?? ""),
  ];

  return `${OAUTH_STATE}=${parts.join("|")}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${OAUTH_STATE_SECONDS}`;
}

/** Reads the cookie written by oauthStateCookieOf. Missing parts take the defaults a first sign-in uses. */
export function parseOAuthState(saved: string): IOAuthStateCookie {
  const [
    state,
    rawTimeZone = "UTC",
    rawInvite = "",
    rawRaid = "",
    rawBack = "",
  ] = saved.split("|");
  const invite = decodeURIComponent(rawInvite);

  return {
    state: state ?? "",
    timeZone: decodeURIComponent(rawTimeZone),
    invite: invite === "" ? null : invite,
    raidId: raidIdOf(rawRaid),
    back: backPathOf(decodeURIComponent(rawBack)),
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
