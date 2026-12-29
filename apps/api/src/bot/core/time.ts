import { QUIET_FROM_HOUR, QUIET_UNTIL_HOUR } from "./time.constants";
import { type TimeStyle } from "./time.types";
import { DAY_MINUTES } from "../../lib/time/time.constants";
import { addDays, localParts, zonedToInstant } from "../../lib/time/time";

const HOUR_MS = 3_600_000;

export function discordTime(ms: number, style: TimeStyle = "F"): string {
  return `<t:${Math.floor(ms / 1000)}:${style}>`;
}

/*
 * The instant quiet time ends for a message sent at nowMs in the player's zone, or null when it is not quiet time.
 * Quiet time runs from QUIET_FROM_HOUR to QUIET_UNTIL_HOUR, and may start the evening before.
 */
export function quietUntil(timeZone: string, nowMs: number): number | null {
  const parts = localParts(timeZone, nowMs);

  if (parts.hour >= QUIET_FROM_HOUR) {
    const tomorrow = addDays(parts.year, parts.month, parts.day, 1);

    return zonedToInstant(
      timeZone,
      tomorrow.year,
      tomorrow.month,
      tomorrow.day,
      QUIET_UNTIL_HOUR
    );
  }

  return parts.hour < QUIET_UNTIL_HOUR
    ? zonedToInstant(
        timeZone,
        parts.year,
        parts.month,
        parts.day,
        QUIET_UNTIL_HOUR
      )
    : null;
}

// Same local calendar day in the player's zone.
export function sameLocalDay(
  timeZone: string,
  first: number,
  second: number
): boolean {
  const firstParts = localParts(timeZone, first);
  const secondParts = localParts(timeZone, second);

  return (
    firstParts.year === secondParts.year &&
    firstParts.month === secondParts.month &&
    firstParts.day === secondParts.day
  );
}

// "22:30" for a minute of the day. 1440 is "midnight"; a later minute is the next morning (1515 is "01:15").
export function clockLabel(minute: number): string {
  if (minute === DAY_MINUTES) {
    return "midnight";
  }

  const hours = String(Math.floor(minute / 60) % 24).padStart(2, "0");

  return `${hours}:${String(minute % 60).padStart(2, "0")}`;
}

export function dayLabel(timeZone: string, ms: number): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone,
  }).format(new Date(ms));
}

/*
 * A date in plain words on the reader's server clock: "Thursday 31 December, 20:00 server time". Discord's own
 * timestamp is not used for it: Discord draws that in each reader's local time, and everyone here reads server time.
 */
export function plainTime(ms: number, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(ms);
  const valueOf = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${valueOf("weekday")} ${valueOf("day")} ${valueOf("month")}, ${valueOf("hour")}:${valueOf("minute")} server time`;
}

/** "in 7 days", "in 5 hours", "tomorrow". Empty when the time has passed. */
export function plainUntil(ms: number, nowMs: number): string {
  const hours = Math.round((ms - nowMs) / HOUR_MS);

  if (hours <= 0) {
    return "";
  }

  if (hours < 24) {
    return `in ${hours} ${hours === 1 ? "hour" : "hours"}`;
  }

  const days = Math.round(hours / 24);

  return days === 1 ? "tomorrow" : `in ${days} days`;
}
