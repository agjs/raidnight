export const LINE_UP_KEYS = [
  "lineUps",
  "askAboutChanges",
  "proposeTimes",
] as const;

// Starting line-up sizes until a leader saves their own (the prototype's sizes, tanks / healers / damage).
export const DEFAULT_LINE_UPS = [
  { label: "10 players", tanks: 2, healers: 2, damage: 6 },
  { label: "20 players", tanks: 2, healers: 5, damage: 13 },
  { label: "40 players", tanks: 4, healers: 10, damage: 26 },
];

// The sample users from `db:dev-seed` that the development sign-in offers (Brakk admin, Vexa leader, Mendra helper, Quill member).
export const DEV_USERS = ["Brakk", "Vexa", "Mendra", "Quill"];

/** The professions that make things, in the order the Crafting page lists them. */
export const CRAFTS = [
  "Alchemy",
  "Cooking",
  "Enchanting",
  "Blacksmithing",
  "Leatherworking",
  "Tailoring",
  "Engineering",
  "First Aid",
];

// Players the bot could not tell about this raid: they switched its messages off, or Discord refused the message.
export const ASK_AGAIN_HOURS = 20;

// How many recipe matches the crafts search returns at most.
export const SEARCH_RESULT_LIMIT = 40;

// The outbox kinds that ask a player whether they can come to a raid.
export const ASK_KINDS = ["raid-proposed", "raid-confirmed", "raid-call"];

// How many past raids the list shows before a reader asks for more.
export const PAST_RAIDS_SHOWN = 5;
