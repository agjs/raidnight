// Leader actions that combine domain engines with stored data: start-time table, roster run, confirm.
export const TZ_FALLBACK = "Europe/Copenhagen";

// A raid is proposed by a leader: it is stored as proposed and announced to everyone with a character.
/** How long players are asked to keep free when the leader did not say how long the raid runs. */
export const ASSUMED_HOURS = 3;

/** The usual start when there is nothing to rank by. */
export const PLAIN_EVENING_HOUR = 20;

/** Hours before the start at which the line-up settles by itself. */
export const SETTLE_HOURS = 24;

// The slots a raider is expected to have enchanted. ASSUMPTION: Forever enchants the slots Classic does.
export const ENCHANT_SLOTS = [
  "back",
  "chest",
  "wrist",
  "hands",
  "feet",
  "main_hand",
];

// The settings a leader or admin can read and change for the community.
export const SETTING_KEYS = [
  "coreAttendanceRatio",
  "overflowRatio",
  "protectedBossesPerPlayer",
  "softReservesPerPlayer",
  "softReservesPerItem",
  "lateCancelHours",
  "longestWaitSpotsPerRaid",
  "spotOfferWaitHours",
  "replacementOfferWaitMinutes",
] as const;

// Plan and roster rows are written in chunks of this size, so one raid never sends one huge statement.
export const INSERT_CHUNK_SIZE = 500;

// Cancelled raids are listed when they start within this window.
export const CANCELLED_LOOKAHEAD_MS = 14 * 86_400_000;

// How far back a started-or-booked raid still blocks an evening in the start-time table.
export const LOOKBACK_HOURS = 12;

// Raids start any time from late afternoon to late evening; a 23:00 start that runs past midnight is normal.
export const START_HOURS = [17, 18, 19, 20, 21, 22, 23];

// A raid can start on any quarter of an hour, so players are counted for each of them.
export const START_MINUTES = [0, 15, 30, 45];

export const START_DAYS = 7;

/** A player asked to fill an open place is not asked for the same raid again within this time. */
export const CALL_AGAIN_HOURS = 20;

/** The message that asks a player to fill a raid's open places. */
export const CALL_KIND = "raid-call";

/** What counts as having been asked to a raid: its invitation as much as a call for players. */
export const ASKED_KINDS = ["raid-confirmed", CALL_KIND];
