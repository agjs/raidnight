/*
 * Delivery: claims unsent outbox rows, builds each message, sends it, and marks it sent, failed or
 * deferred. Claims take a lease (next_attempt_at moves forward), so two workers never send one row.
 */
export const MAX_ATTEMPTS = 5;

// How long a claimed row is held by one worker before another may claim it again.
export const LEASE_MS = 2 * 60_000;

// Card messages that arrive as a new message (the rest change the card where it is).
export const NEWS_KINDS = [
  "raid-proposed",
  "raid-confirmed",
  "raid-call",
  "spot-offer",
  "raid-standby",
  "raid-cancelled",
  "raid-restored",
  "raid-removed",
  "raid-added-back",
  "raid-let-in",
  "raid-signed-up",
  "raid-team",
];

// The messages that are a player's card for a raid: where they stand, in one place.
export const CARD_KINDS = new Set([
  "raid-proposed",
  "raid-confirmed",
  "raid-call",
  "spot-offer",
  "raid-standby",
  "raid-card",
  "raid-cancelled",
  "raid-restored",
  "raid-removed",
  "raid-added-back",
  "raid-let-in",
  "raid-signed-up",
  "raid-team",
]);

// The messages that tell a player they play: their role and bosses, which is also all a reminder says.
export const PLACE_KINDS = [
  "spot-offer",
  "raid-confirmed",
  "raid-let-in",
  "raid-added-back",
  "raid-signed-up",
];

/*
 * Messages that are only true around the raid's start: the reminder an hour before, and the reserves lock at the
 * start. Quiet hours do not hold them, because in the morning they would be about a night that is over.
 */
export const AT_START_KINDS = new Set(["reminder-1h", "reserves-final"]);

export const REMINDER_KINDS = ["reminder-24h", "reminder-1h"];

// A reminder this soon after the place message would say the same thing twice.
export const SAME_NEWS_MS = 3 * 3_600_000;

// Why a row was sent nothing, as stored on the row (leaders read these).
export const OUTBOX_NOTE = {
  messagesOff: "skipped: messages off",
  newerNews: "skipped: newer news is queued",
  toldAlready: "skipped: the place message says it",
  noCard: "skipped: no card to bring up to date",
} as const;
