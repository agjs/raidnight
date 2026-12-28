import {
  type IOverride,
  type ISpan,
  type Answer,
  type Standing,
} from "./standing.types";
import { HOUR_MS, QUARTER_MS } from "../time/time.constants";
import { floorQuarter, slotKey, utcQuarter, utcWeekday } from "../time/time";

/**
 * `usual` holds slotKey(UTC weekday, UTC quarter) for each quarter of an hour the player is usually free.
 * Every quarter the span touches must be free: 22:30 to 01:30 fits a player free from 22:30, not one free from 23:00.
 */
export function isFreeFor(
  span: ISpan,
  usual: ReadonlySet<string>,
  overrides: readonly IOverride[] = []
): boolean {
  if (span.end <= span.start) {
    return false;
  }

  for (
    let quarter = floorQuarter(span.start);
    quarter < span.end;
    quarter += QUARTER_MS
  ) {
    const quarterEnd = quarter + QUARTER_MS;

    if (isAddedAvailable(overrides, quarter, quarterEnd)) {
      continue;
    }

    if (isRemovedAvailable(overrides, quarter, quarterEnd)) {
      return false;
    }

    if (!usual.has(slotKey(utcWeekday(quarter), utcQuarter(quarter)))) {
      return false;
    }
  }

  return true;
}

function isAddedAvailable(
  overrides: readonly IOverride[],
  from: number,
  until: number
): boolean {
  return overrides.some(
    (override) =>
      override.available && override.start <= from && override.end >= until
  );
}

function isRemovedAvailable(
  overrides: readonly IOverride[],
  from: number,
  until: number
): boolean {
  return overrides.some(
    (override) =>
      !override.available && override.start < until && override.end > from
  );
}

export function standingOf(answer: Answer, free: boolean): Standing {
  if (answer !== null) {
    return answer;
  }

  return free ? "free" : "busy";
}

// Counted in for a roster: said in. Nothing else signs a player up.
export function countedIn(answer: Answer): boolean {
  return answer === "in";
}

// A late cancel is an out answer given inside the cut-off before the start (default 12 hours).
export function isLateCancel(
  answeredAt: number,
  startsAt: number,
  cutoffHours = 12
): boolean {
  return startsAt - answeredAt < cutoffHours * HOUR_MS;
}
