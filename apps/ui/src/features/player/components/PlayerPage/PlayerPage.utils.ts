import { PLAYER_PAGE_COPY } from "@/features/player/components/PlayerPage/PlayerPage.constants";

/** The line under "not here": the community the player may have left, or a generic one. */
export function missingLine(communityName: string | undefined): string {
  const name = communityName ?? PLAYER_PAGE_COPY.fallbackCommunity;

  return `They may have left ${name}.`;
}

/** The address a player's profile lives at, from the name the page was opened with. */
export function profileAddress(who: string): string {
  return `/player/${encodeURIComponent(who.toLowerCase())}`;
}
