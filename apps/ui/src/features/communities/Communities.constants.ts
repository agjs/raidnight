/* Query keys for the cache: constants, so reads and invalidations name the same key. */

export const COMMUNITIES_KEYS = {
  communities: () => ["communities"] as const,
  community: (slug: string) => ["community", slug] as const,
  recruiting: () => ["recruiting"] as const,
  review: () => ["review"] as const,
  myCommunities: () => ["my-communities"] as const
};

/** The icon of each role; damage is shown by the melee one. */
export const GROUP_ICON = {
  tank: "tank",
  healer: "healer",
  damage: "melee"
} as const;
