/**
 * Labels for raid dates, months and hours, as the screens word them.
 */

/** "Sunday 27 December" */
export function longDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC"
  }).format(new Date(`${date}T00:00:00Z`));
}

/** "2 December" */
/** "Sun 27 Dec" */
export function shortDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC"
  }).format(new Date(`${date}T00:00:00Z`));
}

/** "December 2026" for a YYYY-MM month. */
export function monthName(month: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(`${month}-01T00:00:00Z`));
}

/** "3 hours", "1 hour", "7.5 hours": a length of time given in minutes, to the quarter of an hour. */
export function hoursText(minutes: number): string {
  const hours = minutes / 60;

  return `${String(hours)} ${hours === 1 ? "hour" : "hours"}`;
}

/** "3 hours a week", "1 hour a week", "7.5 hours a week", from the minutes. */
export function hoursAWeek(minutes: number): string {
  return `${hoursText(minutes)} a week`;
}

/** "20:00 to 23:00", or "from 20:00" when nobody knows how long the raid runs. */
export function hoursOf(raid: { start: string; end: string | null }): string {
  if (raid.end !== null && raid.end !== "") {
    return `${raid.start} to ${raid.end}`;
  }

  return `from ${raid.start}`;
}
