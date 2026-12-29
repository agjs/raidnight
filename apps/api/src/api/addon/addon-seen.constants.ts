// The loot data's "not loot" ids (what an enchanter makes of gear), read once for the life of the process.
export const NOT_LOOT: { ids: ReadonlySet<number> | null } = { ids: null };
