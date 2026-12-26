import type { Weekday } from "@/lib/time/Time.types";
import { WEEK_DAYS } from "@/lib/time/dates.days";

/** The weekday of a YYYY-MM-DD date. */
export function weekdayOf(date: string): Weekday {
  const sundayFirst = new Date(`${date}T00:00:00Z`).getUTCDay();
  const mondayFirst = (sundayFirst + 6) % 7;

  return WEEK_DAYS[mondayFirst] ?? "Mon";
}
