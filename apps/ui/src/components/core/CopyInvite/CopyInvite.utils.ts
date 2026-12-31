import { communityPath } from "@/lib/community/community";

/**
 * A raid's own address, as it is shared: the site, the community and the raid. While the raid is open it is also
 * the invitation to the community, so whoever opens it joins and lands on that raid.
 */
export function raidLinkOf(
  origin: string,
  slug: string,
  raidId: string
): string {
  return `${origin}${communityPath(slug, `/raid/${encodeURIComponent(raidId)}`)}`;
}
