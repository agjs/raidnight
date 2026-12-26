/*
 * Time helpers. Pure: every function takes instants and zone names, and returns values.
 * Weekdays are Monday-based: 0 = Monday ... 6 = Sunday. Hours are 0-23.
 */
export const HOUR_MS = 3_600_000;

export const WEEKDAYS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
] as const;
