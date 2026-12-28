import {
  CURRENT_LOOKBACK_HOURS,
  END_GRACE_HOURS,
  PROPOSED_LISTED_HOURS,
} from "./raid-span.constants";
import { type IRaidSpan } from "./raid-span.types";
import { HOUR_MS } from "../time/time.constants";

/*
 * When a raid is over. Pure.
 * A raid that has started is in progress until a leader ends it. One that nobody ends is ended by the planner once
 * the grace after its planned end has passed.
 */
export function plannedEndMs(raid: IRaidSpan): number {
  return raid.startsAt.getTime() + raid.lengthHours * HOUR_MS;
}

/** The moment the planner ends a raid that no leader ended. */
export function autoEndMs(raid: IRaidSpan): number {
  return plannedEndMs(raid) + END_GRACE_HOURS * HOUR_MS;
}

/** Whether a raid is still ahead or in progress: what "the next raids" lists show. */
export function isCurrent(raid: IRaidSpan, now: number): boolean {
  const proposedLately =
    raid.status === "proposed" &&
    raid.startsAt.getTime() >= now - PROPOSED_LISTED_HOURS * HOUR_MS;

  return raid.status === "confirmed" ? now < autoEndMs(raid) : proposedLately;
}

/** The earliest start a current raid can have: what a query asks for before isCurrent decides. */
export function earliestCurrentStart(now: number): Date {
  return new Date(now - CURRENT_LOOKBACK_HOURS * HOUR_MS);
}
