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
  assignable: (raidId: string, group: string | null) =>
    ["assignable", raidId, group] as const,
  teams: (raidId: string) => ["raid-teams", raidId] as const,
  moveTeam: () => ["move-team"] as const,
  loot: (raidId: string) => ["loot", raidId] as const,
  record: (raidId: string) => ["record", raidId] as const,
  reserveBoard: (raidId: string) => ["reserve-board", raidId] as const,
  pastRaids: (limit: number) => ["past-raids", limit] as const
};

/** How many past raids the list opens with, and how many more each press of "Show more" adds. */
export const PAST_RAIDS_STEP = 5;

export const AWARD_HOWS = [
  "reserve",
  "roll",
  "held",
  "given",
  "looted"
] as const;

export const QUALITIES = [
  "epic",
  "rare",
  "uncommon",
  "legendary",
  "common",
  "poor"
] as const;

/** More players than places: said to the leader in the raid's heading and in the drawer that splits it. */
export const OVERFULL_COPY = {
  signedUp: " signed up for ",
  places: " places"
} as const;
