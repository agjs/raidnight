import { withRaid } from "@/lib/raid/entry";

/** Discord sign-in. With a raid, the person lands on that raid afterwards when they are in its community. */
export function discordLoginUrl(raidId: string | null = null): string {
  const url = `/api/auth/discord/login?tz=${encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone)}`;

  if (raidId === null) {
    return url;
  }

  return `${url}&raid=${encodeURIComponent(raidId)}`;
}

/** Discord sign-in for someone who opened an invite link: the server adds them to the community on success. */
export function joinLoginUrl(
  code: string,
  raidId: string | null = null
): string {
  return `${discordLoginUrl(raidId)}&invite=${encodeURIComponent(code)}`;
}

/** The sign-in page, keeping the raid the visitor was on their way to. */
export function signInPath(raidId: string | null): string {
  return withRaid("/signin", raidId);
}

/** The page a visitor is on, as the address to come back to: the path with its query string. */
export function pageOf(location: { pathname: string; search: string }): string {
  return `${location.pathname}${location.search}`;
}

/**
 * Discord's sign-in again for a member who is signed in already, so Discord can add them to the Raid Night server;
 * they come back to the page they were on (`page`: its path and query string, from pageOf).
 */
export function reconnectUrl(page: string): string {
  return `${discordLoginUrl()}&back=${encodeURIComponent(page)}`;
}
