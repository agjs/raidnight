/* Query keys for the cache: constants, so reads and invalidations name the same key. */

export const LEAD_KEYS = {
  startTimes: (raidId: string) => ["start-times", raidId] as const,
  candidates: (raidId: string) => ["candidates", raidId] as const,
  settings: () => ["settings"] as const,
  readiness: (raidId: string) => ["readiness", raidId] as const,
  cancelPreview: (raidId: string) => ["cancel-preview", raidId] as const,
  cancelledRaids: () => ["cancelled-raids"] as const,
  removedMembers: () => ["removed-members"] as const,
  staff: () => ["staff"] as const,
  craftOrders: (scope: string) => ["craft-orders", scope] as const,
  craftGuide: (spec: string | null) => ["craft-guide", spec] as const,
  rules: () => ["rules"] as const,
  communitySettings: () => ["community-settings"] as const,
  joinRequests: () => ["join-requests"] as const
};
