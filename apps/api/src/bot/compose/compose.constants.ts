export const ROLE_WORD: Record<string, string> = {
  tank: "tank",
  healer: "healer",
  melee: "melee player",
  ranged: "ranged player",
};

// The reasons a composer gives for sending nothing. They are stored on the outbox row, so keep the wording.
export const SKIP_REASON = {
  noPlayer: "no such player",
  raidGone: "the raid is gone",
  noCharacter: "no character",
  raidOver: "the raid is over",
  raidStarted: "the raid has started",
  attendanceKnown: "attendance is already on record",
  notShort: "the line-up is no longer short",
  answered: "the player has answered",
  notOnRoster: "not on the roster",
  offerGone: "the offer is gone",
  saleGone: "the sale is gone",
  requestGone: "the request is gone",
  requestDecided: "the request is already decided",
} as const;
