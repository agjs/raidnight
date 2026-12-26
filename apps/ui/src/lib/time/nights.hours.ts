/**
 * Night hours: how an evening's hours map onto the stored weekday and hour.
 */
import type { IUsualSlot, Weekday } from "@/lib/time/Time.types";
import { WEEK_DAYS } from "@/lib/time/dates.days";
import { hasSlot } from "@/lib/time/dates.usual";
import { NIGHT_ENDS, NIGHT_STARTS } from "@/lib/time/nights.constants";

const nextDay = (day: Weekday): Weekday =>
  WEEK_DAYS[(WEEK_DAYS.indexOf(day) + 1) % 7] ?? "Mon";

/** "20:00", and "01:00" for night hour 25. */
export const clock = (night: number): string =>
  `${String(night % 24).padStart(2, "0")}:00`;

/** The stored slot for a night hour of an evening. */
export function slotOf(day: Weekday, night: number): IUsualSlot {
  if (night < 24) {
    return { day, hour: night };
  }

  return { day: nextDay(day), hour: night - 24 };
}

/** The night hours a player is usually free on one evening, in order. */
export function nightHours(usual: IUsualSlot[], day: Weekday): number[] {
  const out: number[] = [];

  for (let night = NIGHT_STARTS; night < NIGHT_ENDS; night++) {
    const slot = slotOf(day, night);

    if (hasSlot(usual, slot.day, slot.hour)) {
      out.push(night);
    }
  }

  return out;
}
