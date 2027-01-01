import { DAY_MS, HOUR_MS } from "../time/time.constants";
import { countWords } from "../words/words";
import { FIRST_ASK_HOURS, WEEKLY_RESET } from "./raid-nights.constants";
import { type INightProgress, type IWeeklyReset } from "./raid-nights.types";

const DAYS_IN_WEEK = 7;

function isRegion(region: string): region is keyof typeof WEEKLY_RESET {
  return Object.hasOwn(WEEKLY_RESET, region);
}

// A region we have no time for is read as Europe.
function resetFor(region: string): IWeeklyReset {
  const key = region.toLowerCase();

  return isRegion(key) ? WEEKLY_RESET[key] : WEEKLY_RESET.eu;
}

/** The first weekly reset after a moment: until then the bosses killed by that moment stay down. */
export function nextResetAfter(region: string, after: number): number {
  const reset = resetFor(region);
  const day = new Date(after);
  const daysAhead =
    (reset.weekday - day.getUTCDay() + DAYS_IN_WEEK) % DAYS_IN_WEEK;
  const next =
    Date.UTC(
      day.getUTCFullYear(),
      day.getUTCMonth(),
      day.getUTCDate(),
      reset.hour
    ) +
    daysAhead * DAY_MS;

  return next > after ? next : next + DAYS_IN_WEEK * DAY_MS;
}

/**
 * Until when only the players of the night before are asked: a day, or half the time left when the next night is
 * sooner than two days, so the others always have as long to answer as they did.
 */
export function firstAskUntil(now: number, startsAt: number): number {
  return now + Math.min(FIRST_ASK_HOURS * HOUR_MS, (startsAt - now) / 2);
}

/** "9 of 13 bosses are already down", or that none is. */
export function downWords(down: number, bosses: number): string {
  if (down === 0) {
    return "No boss is down yet";
  }

  return down === 1
    ? `1 of ${countWords(bosses, "boss", "bosses")} is already down`
    : `${down} of ${countWords(bosses, "boss", "bosses")} are already down`;
}

/** The line a raid's message has on a later night: which night it is and how far the raid has come. */
export function nightCardLine(progress: INightProgress): {
  label: string;
  value: string;
} {
  return {
    label: `Night ${progress.night}`,
    value: downWords(progress.down, progress.bosses),
  };
}

/** "Continues Friday's raid", by the weekday in the reader's zone. */
export function continuesLine(
  progress: INightProgress,
  timeZone: string
): string {
  const day = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    timeZone,
  }).format(progress.before);

  return `Continues ${day}'s raid`;
}
