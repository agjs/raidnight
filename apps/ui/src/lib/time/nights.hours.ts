/**
 * Night minutes: how an evening's quarters of an hour map onto the stored weekday and minute.
 */
import type { IUsualSlot, Weekday } from "@/lib/time/Time.types";
import { WEEK_DAYS } from "@/lib/time/dates.days";
import { slotKey } from "@/lib/time/dates.usual";
import { NIGHT_ENDS, NIGHT_STARTS, QUARTER } from "@/lib/time/nights.constants";

const DAY_MINUTES = 1440;

const nextDay = (day: Weekday): Weekday =>
  WEEK_DAYS[(WEEK_DAYS.indexOf(day) + 1) % 7] ?? "Mon";

const twoDigits = (value: number): string => String(value).padStart(2, "0");

/** "20:00", "22:30", and "01:15" for night minute 1515. */
export const clock = (night: number): string =>
  `${twoDigits(Math.floor(night / 60) % 24)}:${twoDigits(night % 60)}`;

/** The stored slot for a night minute of an evening. */
export function slotOf(day: Weekday, night: number): IUsualSlot {
  if (night < DAY_MINUTES) {
    return { day, minute: night };
  }

  return { day: nextDay(day), minute: night - DAY_MINUTES };
}

/** Every quarter of an hour of a night from one night minute until another, as the minute each starts at. */
export function quartersBetween(from: number, until: number): number[] {
  return Array.from(
    { length: Math.max(0, Math.ceil((until - from) / QUARTER)) },
    (_, index) => from + index * QUARTER
  );
}

/** The quarters of an hour a player is usually free on one evening, in order, as night minutes. */
export function nightQuarters(usual: IUsualSlot[], day: Weekday): number[] {
  const free = new Set(usual.map(slotKey));

  return quartersBetween(NIGHT_STARTS, NIGHT_ENDS).filter((night) =>
    free.has(slotKey(slotOf(day, night)))
  );
}
