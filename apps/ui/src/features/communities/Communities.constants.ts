/* Query keys for the cache: constants, so reads and invalidations name the same key. */

export const COMMUNITIES_KEYS = {
  communities: () => ["communities"] as const,
  community: (slug: string) => ["community", slug] as const,
  review: () => ["review"] as const,
  myCommunities: () => ["my-communities"] as const
};
