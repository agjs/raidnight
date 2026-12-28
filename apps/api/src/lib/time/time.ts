import { QUARTER_MINUTES, QUARTER_MS } from "./time.constants";

export interface ILocalParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  weekday: number;
}

export interface ICalendarDate {
  year: number;
  month: number;
  day: number;
}

// Offset of a zone from UTC at an instant, in milliseconds (east is positive).
export function zoneOffsetMs(timeZone: string, at: Date): number {
  const valueByType = Object.fromEntries(
    zoneFormatter(timeZone)
      .formatToParts(at)
      .map((part) => [part.type, part.value] as const)
  );
  const wallClockMs = Date.UTC(
    Number(valueByType.year),
    Number(valueByType.month) - 1,
    Number(valueByType.day),
    Number(valueByType.hour),
    Number(valueByType.minute),
    Number(valueByType.second)
  );

  return wallClockMs - Math.floor(at.getTime() / 1000) * 1000;
}

function zoneFormatter(timeZone: string): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

// The wall clock reading in a zone, as parts. weekday is Monday-based.
export function localParts(timeZone: string, instant: number): ILocalParts {
  const at = new Date(instant);
  const shifted = new Date(instant + zoneOffsetMs(timeZone, at));

  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    weekday: (shifted.getUTCDay() + 6) % 7,
  };
}

// The instant at a wall-clock time in a zone. hour may be 24, meaning midnight of the next day.
export function zonedToInstant(
  timeZone: string,
  year: number,
  month: number,
  day: number,
  hour: number,
  minute = 0
): number {
  const dayRoll = hour >= 24 ? 1 : 0;
  // an hour past 24 is that many hours into the next day: a raid night runs past midnight
  const guess = Date.UTC(
    year,
    month - 1,
    day + dayRoll,
    hour >= 24 ? hour - 24 : hour,
    minute
  );
  const first = guess - zoneOffsetMs(timeZone, new Date(guess));

  return guess - zoneOffsetMs(timeZone, new Date(first));
}

// Adds whole days to a calendar date (no zone involved).
export function addDays(
  year: number,
  month: number,
  day: number,
  days: number
): ICalendarDate {
  const shiftedDate = new Date(Date.UTC(year, month - 1, day + days));

  return {
    year: shiftedDate.getUTCFullYear(),
    month: shiftedDate.getUTCMonth() + 1,
    day: shiftedDate.getUTCDate(),
  };
}

// Monday-based weekday of a UTC instant.
export function utcWeekday(instant: number): number {
  return (new Date(instant).getUTCDay() + 6) % 7;
}

/*
 * Converts a usual weekly slot (local weekday, minute of the local day) to the UTC weekday and quarter it falls on.
 * The week is the one containing referenceInstant, so DST is applied as it is that week. A zone half or three
 * quarters of an hour off UTC lands on a quarter too, so nothing is rounded.
 */
export function localSlotToUtc(
  timeZone: string,
  weekday: number,
  minute: number,
  referenceInstant: number
): { weekday: number; quarter: number } {
  const reference = localParts(timeZone, referenceInstant);
  const monday = addDays(
    reference.year,
    reference.month,
    reference.day,
    weekday - reference.weekday
  );
  const instant = zonedToInstant(
    timeZone,
    monday.year,
    monday.month,
    monday.day,
    Math.floor(minute / 60),
    minute % 60
  );

  return { weekday: utcWeekday(instant), quarter: utcQuarter(instant) };
}

// The quarter of the UTC day an instant falls in: 0 is 00:00 to 00:15, 95 is 23:45 to midnight.
export function utcQuarter(instant: number): number {
  const at = new Date(instant);

  return (
    at.getUTCHours() * 4 + Math.floor(at.getUTCMinutes() / QUARTER_MINUTES)
  );
}

// Key used for usual times and standing checks: "weekday-quarter", both UTC.
export function slotKey(weekday: number, quarter: number): string {
  return `${weekday}-${quarter}`;
}

// Start of the UTC quarter of an hour containing an instant.
export function floorQuarter(instant: number): number {
  return Math.floor(instant / QUARTER_MS) * QUARTER_MS;
}

// The next instant strictly after nowMs that falls on `weekday` (0 = Monday) at `hour` in the zone.
export function nextWeekdayAt(
  timeZone: string,
  nowMs: number,
  weekday: number,
  hour: number
): number {
  const parts = localParts(timeZone, nowMs);
  const daysAhead = daysUntilNext(parts, weekday, hour);
  const nextDate = new Date(
    Date.UTC(parts.year, parts.month - 1, parts.day + daysAhead)
  );

  return zonedToInstant(
    timeZone,
    nextDate.getUTCFullYear(),
    nextDate.getUTCMonth() + 1,
    nextDate.getUTCDate(),
    hour
  );
}

// Same weekday later than the hour has passed means a week on, not today.
function daysUntilNext(
  parts: ILocalParts,
  weekday: number,
  hour: number
): number {
  const daysAhead = (weekday - parts.weekday + 7) % 7;

  return daysAhead === 0 && parts.hour >= hour ? 7 : daysAhead;
}
