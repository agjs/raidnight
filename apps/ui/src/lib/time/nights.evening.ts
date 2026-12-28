/**
 * One evening as a stretch of time: read it from the usual times, or write it back.
 */
import type { IUsualSlot, Weekday } from "@/lib/time/Time.types";
import { slotKey } from "@/lib/time/dates.usual";
import { NIGHT_ENDS, NIGHT_STARTS, QUARTER } from "@/lib/time/nights.constants";
import {
  nightQuarters,
  quartersBetween,
  slotOf
} from "@/lib/time/nights.hours";

/** The evening as one stretch, from its first free quarter to the end of its last, in night minutes. Null when not free. */
export function nightRange(
  usual: IUsualSlot[],
  day: Weekday
): { from: number; until: number } | null {
  const quarters = nightQuarters(usual, day);
  const from = quarters[0];
  const last = quarters.at(-1);

  if (from === undefined || last === undefined) {
    return null;
  }

  return { from, until: last + QUARTER };
}

/** The usual week with one evening set to a stretch (or cleared with null). Other evenings are untouched. */
export function withNight(
  usual: IUsualSlot[],
  day: Weekday,
  range: { from: number; until: number } | null
): IUsualSlot[] {
  const own = new Set(
    quartersBetween(NIGHT_STARTS, NIGHT_ENDS).map((night) =>
      slotKey(slotOf(day, night))
    )
  );
  const rest = usual.filter((slot) => !own.has(slotKey(slot)));

  if (range === null) {
    return rest;
  }

  return [
    ...rest,
    ...quartersBetween(range.from, range.until).map((night) =>
      slotOf(day, night)
    )
  ];
}
