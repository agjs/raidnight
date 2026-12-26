/* Query keys for the cache: constants, so reads and invalidations name the same key. */

export const RAID_KEYS = {
  lineupOptions: (
    raidId: string,
    bossIndex: number,
    characterId: string,
    later: boolean,
    withCharacterId: string | null
  ) =>
    [
      "lineup-options",
      raidId,
      bossIndex,
      characterId,
      later,
      withCharacterId
    ] as const,
  loot: (raidId: string) => ["loot", raidId] as const,
  awards: (raidId: string) => ["awards", raidId] as const
};

export const AWARD_HOWS = [
  "reserve",
  "roll",
  "held",
  "given",
  "looted"
] as const;

export const QUALITIES = ["epic", "rare", "uncommon", "legendary"] as const;
