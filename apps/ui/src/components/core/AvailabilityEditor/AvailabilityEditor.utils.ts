import type { IUsualSlot, Weekday } from "@/lib/time/Time.types";
import { WEEK_DAYS, hoursText } from "@/lib/time/dates";
import {
  NIGHT_ENDS,
  QUARTER,
  nightRange,
  quartersBetween
} from "@/lib/time/nights";

import {
  AVAILABILITY_CLASS,
  AVAILABILITY_COPY,
  FIRST_START,
  FULL_DAY_NAME,
  LAST_START,
  LONGEST_EVENING,
  SHORTEST_KEPT,
  USUAL_EVENING
} from "@/components/core/AvailabilityEditor/AvailabilityEditor.constants";
import type {
  IDayRowView,
  INightRange,
  ITimesView
} from "@/components/core/AvailabilityEditor/AvailabilityEditor.types";

/** Every quarter of an hour from `from` to `to`, both included. Empty when `to` is before `from`. */
export function timesBetween(from: number, to: number): number[] {
  return quartersBetween(from, to + QUARTER);
}

/** "3 hours", "1 hour" or "2.5 hours", from the minutes. */
export function hoursLabel(minutes: number): string {
  return hoursText(minutes);
}

/** The line under the week: how long a week is free, or that no day is switched on. */
export function summaryText(minutes: number): string {
  if (minutes === 0) {
    return AVAILABILITY_COPY.none;
  }

  return `${AVAILABILITY_COPY.summaryStart}${hoursLabel(minutes)}${AVAILABILITY_COPY.summaryEnd}`;
}

/** The evening a switched-off day turns on as: the latest evening already set, or the usual one. */
export function lastSetRange(usual: IUsualSlot[]): INightRange {
  for (const day of [...WEEK_DAYS].reverse()) {
    const range = nightRange(usual, day);

    if (range !== null) {
      return range;
    }
  }

  return USUAL_EVENING;
}

/** Keeps a ref callback stable: it brings the chosen hour into view when the list opens. */
export function centreInList(
  el: { scrollIntoView(options: ScrollIntoViewOptions): void } | null
): void {
  el?.scrollIntoView({ block: "center" });
}

/** The start times offered for an evening: the usual range, widened to include the chosen start. */
function fromOptions(range: INightRange): number[] {
  return timesBetween(
    Math.min(FIRST_START, range.from),
    Math.max(LAST_START, range.from)
  );
}

/** The end times offered for an evening: from a quarter of an hour after the start, up to the longest evening. */
function untilOptions(range: INightRange): number[] {
  return timesBetween(
    range.from + QUARTER,
    Math.min(NIGHT_ENDS, Math.max(range.from + LONGEST_EVENING, range.until))
  );
}

/** The start and end times of a switched-on evening, with the handlers that change them. */
function timesView(
  day: Weekday,
  range: INightRange,
  setDay: (day: Weekday, range: INightRange | null) => void
): ITimesView {
  return {
    from: {
      label: `${FULL_DAY_NAME[day]} from`,
      value: range.from,
      options: fromOptions(range),
      end: false,
      onPick: (from) => {
        // a start moved to or past the end takes the end along, an hour on
        setDay(day, {
          from,
          until: Math.min(
            NIGHT_ENDS,
            range.until > from ? range.until : from + SHORTEST_KEPT
          )
        });
      }
    },
    until: {
      label: `${FULL_DAY_NAME[day]} until`,
      value: range.until,
      options: untilOptions(range),
      end: true,
      onPick: (until) => {
        setDay(day, { from: range.from, until });
      }
    },
    hoursText: hoursLabel(range.until - range.from)
  };
}

/** One evening's row: its switch, its name, and its times when it is on. */
export function dayRowView(
  day: Weekday,
  usual: IUsualSlot[],
  setDay: (day: Weekday, range: INightRange | null) => void,
  lastSet: INightRange
): IDayRowView {
  const range = nightRange(usual, day);
  const on = range !== null;

  return {
    day,
    dayName: FULL_DAY_NAME[day],
    on,
    rowClass: AVAILABILITY_CLASS.row,
    switchLabel: `${FULL_DAY_NAME[day]}: ${on ? AVAILABILITY_COPY.free : AVAILABILITY_COPY.notFree}`,
    toggle: () => {
      setDay(day, range === null ? lastSet : null);
    },
    times: range === null ? null : timesView(day, range, setDay)
  };
}
