/* Query keys for the cache: constants, so reads and invalidations name the same key. */

export const YOU_KEYS = {
  why: (decisionId: string) => ["why", decisionId] as const,
  craftSharing: () => ["craft-sharing"] as const,
  me: () => ["me"] as const
};
