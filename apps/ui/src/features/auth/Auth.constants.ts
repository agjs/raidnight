/* Query keys for the cache: constants, so reads and invalidations name the same key. */

export const AUTH_KEYS = {
  join: (code: string) => ["join", code] as const,
  raidInvitation: (raidId: string, slug: string | null) =>
    ["raid-invitation", raidId, slug] as const,
  raidHome: (raidId: string | null) => ["raid-home", raidId] as const
};
