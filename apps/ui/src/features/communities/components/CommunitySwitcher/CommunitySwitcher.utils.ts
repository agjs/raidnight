import { COMMUNITY_MENU_COPY } from "@/features/communities/components/CommunitySwitcher/CommunitySwitcher.constants";
import type { IMenuEntry } from "@/features/communities/components/CommunitySwitcher/CommunitySwitcher.types";

/** The current community first, then the player's others in the order they came. */
export function orderEntries(
  communities: { slug: string; name: string; crest?: string }[],
  currentSlug: string
): IMenuEntry[] {
  const entries = communities.map((community) => ({
    slug: community.slug,
    name: community.name,
    crest: community.crest,
    isCurrent: community.slug === currentSlug
  }));

  return entries.sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent));
}

export function menuLabel(name: string): string {
  return `${name}: ${COMMUNITY_MENU_COPY.yourCommunities}`;
}
