import type { Region } from "@/lib/game/Game.types";
import { WEEK_DAYS, weekdayOf } from "@/lib/time/dates";

import { RESET_DAY } from "@/components/core/AvailabilityEditor/index";

import {
  COPY,
  DAYS_PER_WEEK,
  DOT_SEPARATOR,
  MS_PER_DAY
} from "@/features/raid/components/WeekGrid/WeekGrid.constants";

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  return isoDate(new Date(Date.parse(`${date}T00:00:00Z`) + days * MS_PER_DAY));
}

/** A date in UTC, so the day shown is the day stored, whatever the viewer's clock. */
export function dayText(
  date: string,
  options: Intl.DateTimeFormatOptions
): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    ...options
  });
}

export function isBlank(
  value: string | null | undefined
): value is "" | null | undefined {
  return value === undefined || value === null || value === "";
}

/** How many days into the raid week today falls: the week starts on the region's reset day. */
export function daysSinceReset(today: string, region: Region): number {
  return (
    (WEEK_DAYS.indexOf(weekdayOf(today)) -
      WEEK_DAYS.indexOf(RESET_DAY[region]) +
      DAYS_PER_WEEK) %
    DAYS_PER_WEEK
  );
}

/** The raid week a date falls in, counted from the week today is in. */
export function weekIndexOf(
  date: string,
  today: string,
  region: Region
): number {
  const reset = daysSinceReset(today, region);
  const weeks = Math.floor(
    (Date.parse(date) - Date.parse(today) + reset * MS_PER_DAY) /
      (DAYS_PER_WEEK * MS_PER_DAY)
  );

  return Math.max(0, weeks);
}

/** The week the page opens on: the one holding the raid being looked at, when it is still to come. */
export function openingPage(
  today: string,
  region: Region,
  focusDate: string | undefined
): number {
  if (isBlank(focusDate) || focusDate < today) {
    return 0;
  }

  return weekIndexOf(focusDate, today, region);
}

export function weekStart(today: string, page: number, region: Region): string {
  return addDays(today, page * DAYS_PER_WEEK - daysSinceReset(today, region));
}

export function weekDates(start: string): string[] {
  return Array.from({ length: DAYS_PER_WEEK }, (_, offset) =>
    addDays(start, offset)
  );
}

export function weekTitle(
  page: number,
  start: string,
  labels: { thisWeek: string; nextWeek: string; of: string }
): string {
  if (page === 0) {
    return labels.thisWeek;
  }

  if (page === 1) {
    return labels.nextWeek;
  }

  return `${labels.of} ${dayText(start, { day: "numeric", month: "long" })}`;
}

/** "Mon 3 Mar to Sun 9 Mar": the first and last day of the week. */
export function rangeText(start: string, end: string): string {
  const from = dayText(start, {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
  const until = dayText(end, {
    weekday: "short",
    day: "numeric",
    month: "short"
  });

  return `${from} ${COPY.to} ${until}`;
}

/** The header's count line: the dates of the week, and the day the raids reset on. */
export function countText(start: string, lastDay: string): string {
  const resetDay = dayText(start, { weekday: "long" });

  return `${rangeText(start, lastDay)}${DOT_SEPARATOR}${COPY.raidsResetOn} ${resetDay}`;
}
