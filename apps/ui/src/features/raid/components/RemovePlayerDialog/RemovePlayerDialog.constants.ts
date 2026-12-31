export const TITLE_ID = "remove-player-title";

/** The longest reason the server keeps. */
export const REASON_MAX = 200;

export const COPY = {
  titlePrefix: "Remove ",
  titleSuffix: " from the raid?",
  reason: "Reason",
  reasonNote: "optional, they are told it",
  reasonPlaceholder: "For example: we have too many healers tonight",
  told: "They are told on Discord. No penalty.",
  remove: "Remove from raid",
  keep: "Keep them",
  out: " is out and has been told.",
  outAndOffered: " is out. Their place is offered on."
} as const;
