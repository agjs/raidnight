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

/** Written text: the rules as a reader sees them, and as they are edited. */
export const PROSE_CLASS =
  "max-w-[72ch] text-[16px] leading-[1.65] text-fg-soft [&_:is(ul,ol)]:m-0 [&_:is(ul,ol)]:mb-3 [&_:is(ul,ol)]:pl-6 [&_li]:my-1 [&_li]:marker:font-bold [&_li]:marker:text-brass [&_li>p]:m-0 [&_p]:m-0 [&_p]:mb-3 [&_strong]:font-bold [&_strong]:text-fg";
