export const MARK = {
  attended: "Attended",
  late: "Late",
  cancelled: "Cancelled in time",
  "no-show": "No-show"
} as const;

export const COPY = {
  kill: "boss kill",
  kills: "boss kills",
  wipe: "wipe",
  wipes: "wipes",
  item: "item",
  items: "items",
  handedOut: "handed out.",
  came: "came",
  late: "late",
  didNot: "did not.",
  attendance: "Attendance it will set",
  was: "was",
  matches: "Attendance already matches this report.",
  noPull: "No boss was pulled, so attendance stays as it is.",
  loot: "Loot",
  strangers: "Not on this raid's roster, so left out:",
  unknownBosses: "Fights the site does not know as bosses of this raid:"
} as const;
