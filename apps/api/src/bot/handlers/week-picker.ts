import { datesLeftThisWeek, isWeekDate } from "../../api/availability";
import { ApiErrors } from "../../lib/errors";
import { zonedToInstant } from "../../lib/time/time";
import { dateArg } from "../core/custom-id";
import { dayLabel } from "../core/time";
import { type IDayChoice } from "../messages/weekly.types";

// A day of the week as the picker shows it: its date and its name in the player's zone.
export function dayChoice(timeZone: string, date: string): IDayChoice {
  const [year = NaN, month = NaN, day = NaN] = date.split("-").map(Number);

  return {
    date,
    label: dayLabel(timeZone, zonedToInstant(timeZone, year, month, day, 12)),
  };
}

// The days left this week, as picker choices.
export function weekChoices(timeZone: string, nowMs: number): IDayChoice[] {
  return datesLeftThisWeek(timeZone, nowMs).map((date) =>
    dayChoice(timeZone, date)
  );
}

// The day argument of a week picker button: a date that is still this week; anything else is out of date.
export function weekDay(
  timeZone: string,
  nowMs: number,
  raw: string | undefined
): IDayChoice {
  const date = dateArg(raw);

  if (date === null || !isWeekDate(timeZone, nowMs, date)) {
    throw ApiErrors.conflict("that day is not left this week");
  }

  return dayChoice(timeZone, date);
}
