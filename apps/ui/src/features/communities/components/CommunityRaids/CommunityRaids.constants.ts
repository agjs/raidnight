export const COPY = {
  upcoming: "Coming up",
  noUpcoming: "No raid has a set time right now.",
  recent: "Recent raids",
  noRecent: "No raid has been played yet.",
  raid: "Raid",
  needed: "Still needed",
  full: "Full",
  bosses: "Bosses killed",
  players: "Players",
  notRecorded: "Not recorded"
} as const;

/** What a number of open places is called, for one and for more. */
export const NEEDED_WORDS = {
  tank: ["tank", "tanks"],
  healer: ["healer", "healers"],
  damage: ["damage", "damage"]
} as const;
