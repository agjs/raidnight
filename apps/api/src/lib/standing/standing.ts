import {
  type IOverride,
  type ISpan,
  type Answer,
  type Standing,
} from "./standing.types";
import { HOUR_MS } from "../time/time.constants";
import { floorHour, slotKey, utcWeekday } from "../time/time";

/** `usual` holds slotKey(UTC weekday, UTC hour) for each hour the player is usually free. */
export function isFreeFor(
  span: ISpan,
  usual: ReadonlySet<string>,
  overrides: readonly IOverride[] = []
): boolean {
  if (span.end <= span.start) {
    return false;
  }

  for (let hour = floorHour(span.start); hour < span.end; hour += HOUR_MS) {
    const hourEnd = hour + HOUR_MS;

    if (isAddedAvailable(overrides, hour, hourEnd)) {
      continue;
    }

    if (isRemovedAvailable(overrides, hour, hourEnd)) {
      return false;
    }

    if (!usual.has(slotKey(utcWeekday(hour), new Date(hour).getUTCHours()))) {
      return false;
    }
  }

  return true;
}

function isAddedAvailable(
  overrides: readonly IOverride[],
  hour: number,
  hourEnd: number
): boolean {
  return overrides.some(
    (override) =>
      override.available && override.start <= hour && override.end >= hourEnd
  );
}

function isRemovedAvailable(
  overrides: readonly IOverride[],
  hour: number,
  hourEnd: number
): boolean {
  return overrides.some(
    (override) =>
      !override.available && override.start < hourEnd && override.end > hour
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
