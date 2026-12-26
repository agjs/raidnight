import type { ISessionCommunity } from "@/app/router/routes.types";

/** A redirect is a real address; no address means the page stays where it is. */
export function isRedirectTarget(
  target: string | null | undefined
): target is string {
  return target !== undefined && target !== null && target !== "";
}

/** The community a player goes to: the one they were last in, or else their first. */
export function homeCommunity<T extends ISessionCommunity>(
  communities: T[],
  lastSlug: string | null
): T | undefined {
  return (
    communities.find((community) => community.slug === lastSlug) ??
    communities[0]
  );
}

/** Old addresses reach a community only when the player is in exactly one. */
export function soleCommunity<T extends ISessionCommunity>(
  communities: T[]
): T | undefined {
  if (communities.length === 1) {
    return communities[0];
  }

  return undefined;
}

/** A raid's own address, with the tab it was opened on when there is one. */
export function raidPath(raidId: string, tab: string | undefined): string {
  if (tab === undefined || tab === "") {
    return `/raid/${encodeURIComponent(raidId)}`;
  }

  return `/raid/${encodeURIComponent(raidId)}/${encodeURIComponent(tab)}`;
}
