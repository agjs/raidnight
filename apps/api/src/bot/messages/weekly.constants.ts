/** The latest a changed day can run, as a minute of that day: 03:00 the next morning. */
export const LATEST_UNTIL = 1620;

/** The last minute of a day a time can start at: 23:45. */
export const LATEST_FROM = 1425;

// The start times offered when a player says from when they are free, as minutes of the day: 16:00 to 23:00.
export const PICKER_STARTS = [960, 1020, 1080, 1140, 1200, 1260, 1320, 1380];

// The minutes of an hour a time can fall on: the pickers reach each of them.
export const QUARTERS_OF_HOUR = [0, 15, 30, 45] as const;

// Buttons per row in the start and end pickers.
export const PICKER_BUTTONS_PER_ROW = 4;

// How many end times the end picker offers, an hour apart.
export const UNTIL_PICKER_OPTIONS = 8;

// The weekdays as the usual times name them, Monday first.
export const WEEK_DAYS: readonly string[] = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];
