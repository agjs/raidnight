import { clockLabel } from "../core/time";
import { DAY_MINUTES } from "../../lib/time/time.constants";
import { isNameable, listWords } from "../../lib/words/words";
import { WEEK_DAYS } from "./weekly.constants";
import { type IUsualRange, type IWeekRow } from "./weekly.types";

/*
 * The usual times as the fewest rows that say them: days with the same times share a row ("Every day",
 * "Mon to Fri", "Sat and Sun"), and an evening that runs past midnight is one span on the evening's day
 * ("22:00 to 02:00") instead of a piece on each side of midnight. Pure: the ranges are already in the
 * player's zone.
 */

interface ISpan {
  from: number;
  until: number;
}

const dayIndexOf = (day: string) => WEEK_DAYS.indexOf(day);

// The day after, with Sunday followed by Monday: the times repeat every week.
const dayAfter = (index: number) => (index + 1) % WEEK_DAYS.length;

const dayBefore = (index: number) =>
  (index + WEEK_DAYS.length - 1) % WEEK_DAYS.length;

function spansOn(ranges: IUsualRange[], index: number): ISpan[] {
  return ranges
    .filter((range) => dayIndexOf(range.day) === index)
    .map((range) => ({ from: range.from, until: range.until }))
    .sort((first, second) => first.from - second.from);
}

// The piece of a day that starts at 00:00 and ends before the day does: the tail of the evening before, perhaps.
function morningOf(spans: ISpan[]): ISpan | undefined {
  return spans.find((span) => span.from === 0 && span.until < DAY_MINUTES);
}

// The piece of a day that runs up to midnight without being the whole day.
function eveningOf(spans: ISpan[]): ISpan | undefined {
  return spans.find((span) => span.until === DAY_MINUTES && span.from > 0);
}

/*
 * An evening and the next morning are one span when together they are shorter than a day: the morning ends no
 * later than the evening began.
 */
function joins(
  evening: ISpan | undefined,
  morning: ISpan | undefined
): morning is ISpan {
  return (
    evening !== undefined &&
    morning !== undefined &&
    morning.until <= evening.from
  );
}

// One day's spans with the night joined: the evening takes the next morning, and gives up its own to the day before.
function nightsJoined(ranges: IUsualRange[], index: number): ISpan[] {
  const spans = spansOn(ranges, index);
  const evening = eveningOf(spans);
  const nextMorning = morningOf(spansOn(ranges, dayAfter(index)));
  const morning = morningOf(spans);
  const isMorningTaken = joins(
    eveningOf(spansOn(ranges, dayBefore(index))),
    morning
  );

  return spans
    .filter((span) => !(isMorningTaken && span === morning))
    .map((span) =>
      span === evening && joins(evening, nextMorning)
        ? { from: span.from, until: DAY_MINUTES + nextMorning.until }
        : span
    );
}

const spanText = (span: ISpan) =>
  `${clockLabel(span.from)} to ${clockLabel(span.until)}`;

// "20:00 to 23:30", up to three spans in a row; a day cut into more is counted, with its first and last time.
function timesText(spans: ISpan[]): string {
  if (isNameable(spans)) {
    return spans.map(spanText).join(", ");
  }

  const first = spans.at(0);
  const last = spans.at(-1);

  return `${spans.length} times between ${clockLabel(first?.from ?? 0)} and ${clockLabel(last?.until ?? 0)}`;
}

// Runs of days that follow each other within the week, as [first, last] indexes.
function runsOf(indexes: number[]): [number, number][] {
  return indexes.reduce<[number, number][]>((runs, index) => {
    const last = runs.at(-1);

    return last?.[1] === index - 1
      ? [...runs.slice(0, -1), [last[0], index]]
      : [...runs, [index, index]];
  }, []);
}

const dayName = (index: number) => WEEK_DAYS[index] ?? "";

// A run of three or more days is "Mon to Fri"; shorter runs are their days.
function runWords([first, last]: [number, number]): string[] {
  return last - first >= 2
    ? [`${dayName(first)} to ${dayName(last)}`]
    : Array.from({ length: last - first + 1 }, (_, step) =>
        dayName(first + step)
      );
}

// The days of one row in words: every day, a run, a few days, or every day but the few that differ.
export function daysLabel(indexes: number[]): string {
  if (indexes.length === WEEK_DAYS.length) {
    return "Every day";
  }

  const words = runsOf(indexes).flatMap(runWords);
  const others = WEEK_DAYS.filter((_, index) => !indexes.includes(index));

  return isNameable(words) || !isNameable(others)
    ? listWords(words)
    : `Every day but ${listWords(others)}`;
}

// The rows of the weekly check and of /times, in week order of each row's first day.
export function weekRows(ranges: IUsualRange[]): IWeekRow[] {
  const days = WEEK_DAYS.map((_, index) => ({
    index,
    times: timesText(nightsJoined(ranges, index)),
  })).filter((day) => day.times !== "");
  const distinct = [...new Set(days.map((day) => day.times))];

  return distinct.map((times) => ({
    days: daysLabel(
      days.filter((day) => day.times === times).map((day) => day.index)
    ),
    times,
  }));
}
