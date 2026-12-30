/** The day raids reset in each region. ASSUMPTION: Forever keeps the usual days. */
export const RESET_DAY = {
  EU: "Wed",
  US: "Tue",
  KR: "Thu",
  TW: "Thu"
} as const;

export const MS_PER_DAY = 86_400_000;
export const DAYS_PER_WEEK = 7;
export const DAY_MINUTES = 1440;

export const WEEK_COPY = {
  to: "to",
  raidsResetOn: "raids reset on",
  separator: " · "
} as const;
