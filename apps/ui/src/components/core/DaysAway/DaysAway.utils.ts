import type { IDayChange } from "@/lib/calendar/Calendar.types";
import type { IUsualSlot } from "@/lib/time/Time.types";
import { weekdayOf } from "@/lib/time/dates";
import { nightQuarters } from "@/lib/time/nights";
import { addDays } from "@/lib/time/raid-week";
import { DAY_MINUTES } from "@/lib/time/raid-week.constants";

import { DAYS_AHEAD } from "@/components/core/DaysAway/DaysAway.constants";

/** The change that takes a whole day away, when there is one. */
export function awayChangeOn(
  dayChanges: IDayChange[],
  date: string
): IDayChange | undefined {
  return dayChanges.find(
    (change) =>
      change.date === date &&
      !change.available &&
      change.from === 0 &&
      change.until >= DAY_MINUTES
  );
}

/** The coming days that can be marked away: those the player usually raids on, and any already away. */
export function comingDays(
  today: string,
  usual: IUsualSlot[],
  dayChanges: IDayChange[]
): string[] {
  return Array.from({ length: DAYS_AHEAD }, (_, offset) =>
    addDays(today, offset)
  ).filter(
    (date) =>
      nightQuarters(usual, weekdayOf(date)).length > 0 ||
      awayChangeOn(dayChanges, date) !== undefined
  );
}
