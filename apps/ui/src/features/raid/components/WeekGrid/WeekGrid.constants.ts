/** The label and tone of a standing on a raid: signed up, can come, not signed up, out. */
export const STANDING_VIEW = {
  in: { tone: "g", text: "Signed up" },
  free: { tone: "n", text: "Can you come?" },
  busy: { tone: "n", text: "Not signed up" },
  out: { tone: "r", text: "You are out" }
} as const;

/** A raid whose length nobody set is drawn this long. */
export const ASSUMED_HOURS = 3;
export const ROW_HEIGHT = 40;

/** The rows always shown: 17:00 to 02:00. More are added when a raid or a free hour falls outside. */
export const FIRST_HOUR = 17;
export const LAST_HOUR = 26;

export const MS_PER_DAY = 86_400_000;
export const DAY_MINUTES = 1440;
export const DAYS_PER_WEEK = 7;

/** Keeps today's column clear of the edge when the week scrolls sideways. */
export const SCROLL_OFFSET = 40;

export const NO_BREAK_SPACE = "\u00a0";

export const COPY = {
  sectionLabel: "Raid week",
  previousWeek: "The raid week before",
  nextWeek: "The next raid week",
  thisRaidWeek: "This raid week",
  nextRaidWeek: "Next raid week",
  raidWeekOf: "Raid week of",
  thisWeek: "This week",
  myRaidTimes: "My raid times",
  timesSubtitle: "Your usual days. Each change saves.",
  done: "Done",
  today: "Today",
  to: "to",
  raidsResetOn: "raids reset on",
  markAway: "Mark away",
  awayUndo: "Away · undo",
  away: "Away",
  youAreFree: "You are free",
  later: "Later",
  proposedPrefix: "Proposed · ",
  noTimeYet: "No time set yet",
  backToUsualHours: "Back to your usual hours on",
  youAreAwayOn: "You are away on"
} as const;

export const DOT_SEPARATOR = " · ";
export const PREVIOUS_SYMBOL = "‹";
export const NEXT_SYMBOL = "›";
export const TIMES_TITLE_ID = "times-title";
