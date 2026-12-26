// Naming a community. Pure: what a name may be, and the address made from it.
export const COMMUNITY_NAME_MIN = 3;

export const COMMUNITY_NAME_MAX = 40;

/** How many communities one person may have started and still run. */
export const COMMUNITIES_PER_PERSON = 3;

// Words that are part of the site's own addresses, or that would pass a community off as Raid Night itself.
export const RESERVED_WORDS = [
  "api",
  "c",
  "join",
  "signin",
  "sign-in",
  "welcome",
  "not-invited",
  "new",
  "admin",
  "raid",
  "raids",
  "lead",
  "me",
  "calendar",
  "assets",
  "raidnight",
  "raid-night",
  "official",
  "support",
  "help",
  "staff",
  "moderator",
  "discord",
  "blizzard",
  "system",
  "null",
  "undefined",
] as const;
