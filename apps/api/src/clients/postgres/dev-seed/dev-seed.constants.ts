// The sample community's zone: every "usual time" and raid date is in it.
export const TZ = "Europe/Copenhagen";

// The moment the sample was first drawn for. Its dates are moved by whole weeks from here: dev-seed.calendar.ts.
export const NOW_REF = Date.parse("2026-12-23T12:00:00Z");

// The least time a test's sample is written before its first upcoming raid.
export const TEST_HOURS_AHEAD = 48;

/** The address of the sample community the development users are in. */
export const SAMPLE_SLUG = "the-late-shift";

export const LEADER_PRESET_SLUG = "vexa-regulars";

export const DAY_INDEX: Record<string, number> = {
  Mon: 0,
  Tue: 1,
  Wed: 2,
  Thu: 3,
  Fri: 4,
  Sat: 5,
  Sun: 6,
};
