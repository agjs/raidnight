import { HOUR_MS } from "../../../lib/time/time.constants";
import { addDays, zonedToInstant } from "../../../lib/time/time";
import { NOW_REF, TZ } from "./dev-seed.constants";

/*
 * When the sample happens. Its dates are written as they were first drawn, for the week of Wednesday
 * 23 December 2026 (the Barrow Deeps on Sunday the 27th at 20:00). A calendar moves all of them by the same whole
 * number of weeks, so every raid keeps its weekday and hour, the past raids stay past, and the next raid is always
 * still to come whenever the seed runs.
 */
export interface ISeedCalendar {
  /** The instant of a date and hour of the drawn sample, in the sample's zone, moved to the calendar's weeks. */
  at: (year: number, month: number, day: number, hour: number) => number;
  /** The moment the sample is written from: not after now, and in the week before the first upcoming raid. */
  now: number;
}

const WEEK_MS = 7 * 24 * HOUR_MS;

// The first upcoming raid of the drawn sample: the Barrow Deeps, Sunday 27 December 2026 at 20:00.
const FIRST_RAID = { year: 2026, month: 12, day: 27, hour: 20 };

// The last raid of the drawn record: Sunday 20 December 2026 at 20:00. It is over four hours later.
const LAST_PAST_RAID = { year: 2026, month: 12, day: 20, hour: 20 };

const PAST_RAID_OVER_HOURS = 4;

interface IDrawnTime {
  year: number;
  month: number;
  day: number;
  hour: number;
}

// A drawn date and hour, moved by whole weeks of calendar days: a change of summer time in between moves no hour.
function movedInstant(drawn: IDrawnTime, weeks: number): number {
  const moved = addDays(drawn.year, drawn.month, drawn.day, weeks * 7);

  return zonedToInstant(TZ, moved.year, moved.month, moved.day, drawn.hour);
}

// A count of weeks from one instant to another; summer time can put it one out, so callers try its neighbours.
function weeksBetween(from: number, to: number): number {
  return Math.round((to - from) / WEEK_MS);
}

/**
 * The calendar for a seed run at `now`: the first upcoming raid starts at least `aheadHours` after it, in the
 * earliest week that allows. The record is moved by the same weeks, or by one fewer when its last raid would
 * otherwise not be over yet (a first raid more than a week away leaves the Sunday before it still to come).
 */
export function seedCalendar(now: number, aheadHours: number): ISeedCalendar {
  const earliest = now + aheadHours * HOUR_MS;
  const near = weeksBetween(movedInstant(FIRST_RAID, 0), earliest);
  const weeks =
    [near - 1, near, near + 1].find(
      (count) => movedInstant(FIRST_RAID, count) >= earliest
    ) ?? near + 2;
  const over = now - PAST_RAID_OVER_HOURS * HOUR_MS;
  const pastWeeks =
    [weeks, weeks - 1].find(
      (count) => movedInstant(LAST_PAST_RAID, count) <= over
    ) ?? weeks - 2;

  return {
    at: (year, month, day, hour) => {
      const drawn = { year, month, day, hour };
      const isRecord = movedInstant(drawn, 0) < NOW_REF;

      return movedInstant(drawn, isRecord ? pastWeeks : weeks);
    },
    now: Math.min(now, NOW_REF + weeks * WEEK_MS),
  };
}
