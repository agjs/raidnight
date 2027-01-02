import { type IWeeklyReset } from "./raid-nights.types";

/*
 * When the week's raids come back, by region: bosses killed before it are up again after it, so a raid can only be
 * continued until then. Every raid resets at the same moment, and the moment is a fixed one in UTC.
 * ASSUMPTION: Forever's published schedule, which its makers call the current plan.
 */
export const WEEKLY_RESET = {
  us: { weekday: 2, hour: 15 },
  eu: { weekday: 3, hour: 4 },
  kr: { weekday: 3, hour: 23 },
  tw: { weekday: 3, hour: 23 },
} as const satisfies Record<string, IWeeklyReset>;

/** The longest the players of the night before are asked ahead of everyone else. */
export const FIRST_ASK_HOURS = 24;
