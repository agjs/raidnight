/**
 * One evening as a stretch of hours: read it from the usual times, or write it back.
 */
import type { IUsualSlot, Weekday } from "@/lib/time/Time.types";
import { NIGHT_ENDS, NIGHT_STARTS } from "@/lib/time/nights.constants";
import { nightHours, slotOf } from "@/lib/time/nights.hours";

/** The evening as one stretch, from its first free hour to the end of its last. Null when not free. */
export function nightRange(
  usual: IUsualSlot[],
  day: Weekday
): { from: number; until: number } | null {
  const hours = nightHours(usual, day);
  const from = hours[0];
  const last = hours.at(-1);

  if (from === undefined || last === undefined) {
    return null;
  }

  return { from, until: last + 1 };
}

/** The usual week with one evening set to a stretch (or cleared with null). Other evenings are untouched. */
export function withNight(
  usual: IUsualSlot[],
  day: Weekday,
  range: { from: number; until: number } | null
): IUsualSlot[] {
  const ownKeys = new Set<string>();

  for (let night = NIGHT_STARTS; night < NIGHT_ENDS; night++) {
    const slot = slotOf(day, night);

    ownKeys.add(`${slot.day}-${String(slot.hour)}`);
  }

  const rest = usual.filter(
    (slot) => !ownKeys.has(`${slot.day}-${String(slot.hour)}`)
  );

  if (range === null) {
    return rest;
  }

  const added: IUsualSlot[] = [];

  for (let night = range.from; night < range.until; night++) {
    added.push(slotOf(day, night));
  }

  return [...rest, ...added];
}
