import { HOUR_MS } from "../../lib/time/time.constants";
import { ROLES } from "../../lib/roles/roles.constants";
import { type Role } from "../../lib/roles/roles.types";

/*
 * Spot offers: a player is offered a spot in a raid and can take it or pass. The offer's window
 * comes from design.md: a few hours when the raid is more than a day away, 20 minutes inside a day.
 */
export const DAY_MS = 24 * HOUR_MS;

const MINUTE_MS = 60_000;

// Pure: how long an offer stays open, given the raid start and the two settings (hours, minutes).
export function offerWindowMs(
  startsAtMs: number,
  nowMs: number,
  hours: number,
  minutes: number
): number {
  const untilStartMs = startsAtMs - nowMs;

  return untilStartMs > DAY_MS ? hours * HOUR_MS : minutes * MINUTE_MS;
}

// Offer rows store the role as text; this returns the planner role it names, or undefined for anything else.
export function parseRole(value: string): Role | undefined {
  return ROLES.find((role) => role === value);
}
