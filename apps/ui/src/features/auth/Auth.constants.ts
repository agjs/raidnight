/* Query keys for the cache: constants, so reads and invalidations name the same key. */

export const AUTH_KEYS = {
  join: (code: string) => ["join", code] as const,
  methods: () => ["auth-methods"] as const
};
