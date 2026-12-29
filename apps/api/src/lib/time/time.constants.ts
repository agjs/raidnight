/*
 * Time helpers. Pure: every function takes instants and zone names, and returns values.
 * Weekdays are Monday-based: 0 = Monday ... 6 = Sunday. Hours are 0-23.
 * Usual times are kept by the quarter of an hour: quarter 0-95 of a day, or the minute of the day it starts at.
 */
export const HOUR_MS = 3_600_000;

export const QUARTER_MS = 900_000;

export const QUARTER_MINUTES = 15;

export const DAY_MINUTES = 1440;

export const WEEKDAYS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
] as const;

export const DAY_MS = 86_400_000;
