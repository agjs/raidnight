/*
 * Server time: the clock of the realms a player's character is on. Every time the site and the bot show is read
 * on this clock, so everyone in a community reads the same hour as in game.
 * ASSUMPTION: US realms are read on Pacific time, the clock Blizzard's own US schedule uses.
 */
export const SERVER_TIME_ZONE = {
  EU: "Europe/Paris",
  US: "America/Los_Angeles",
  KR: "Asia/Seoul",
  TW: "Asia/Taipei",
} as const;

/** The clock of a player who has no character yet. */
export const DEFAULT_SERVER_TIME_ZONE = SERVER_TIME_ZONE.EU;
