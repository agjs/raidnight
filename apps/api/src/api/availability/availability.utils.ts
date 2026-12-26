import { localParts } from "../../lib/time/time";

/*
 * Pure: the player's week and dates. Weeks are Monday-based; dates are local to the player's zone, as YYYY-MM-DD.
 */

// The local dates from today to the coming Sunday.
export function datesLeftThisWeek(timeZone: string, nowMs: number): string[] {
  const today = localParts(timeZone, nowMs);
  const daysLeft = 7 - today.weekday;

  return Array.from({ length: daysLeft }, (_, offset) => {
    const day = new Date(
      Date.UTC(today.year, today.month - 1, today.day + offset)
    );

    return [
      day.getUTCFullYear(),
      String(day.getUTCMonth() + 1).padStart(2, "0"),
      String(day.getUTCDate()).padStart(2, "0"),
    ].join("-");
  });
}

// Whether a date string is one of the dates the player can still change this week.
export function isWeekDate(
  timeZone: string,
  nowMs: number,
  date: string
): boolean {
  return datesLeftThisWeek(timeZone, nowMs).includes(date);
}

// A YYYY-MM-DD string as its year, month and day; anything missing reads as 0.
export function dateParts(date: string): {
  year: number;
  month: number;
  day: number;
} {
  const [year = 0, month = 0, day = 0] = date.split("-").map(Number);

  return { year, month, day };
}
