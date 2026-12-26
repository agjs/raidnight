import { type RaidRow } from "../../api/raids";
import { reservesLocked } from "../../lib/reserves/reserves";
import { uuidArg } from "../core/custom-id";
import { nonEmptyText, textOf } from "../core/text";

import { raidInfo } from "../data/raids";
import { type IRaidInfo } from "../data/data.types";
import { type IHoldFacts } from "../messages/holds.types";
import { type Composed } from "./compose.types";

// A composer that has nothing to send: the reason is kept for the outbox row.
export const skip = (reason: string): Composed => ({ skip: reason });

// A number from a payload value; NaN when it is not a number.
export const numberOf = (value: unknown): number => Number(value);

// An id stored in a payload (a UUID string), or null when the payload has none.
export const idOf = (value: unknown): string | null =>
  typeof value === "string" && uuidArg(value) !== null ? value : null;

// The raid a row is about, or null when the row names none or the raid is gone.
export function raidInfoOf(raidId: string | null): Promise<IRaidInfo | null> {
  return raidId === null ? Promise.resolve(null) : raidInfo(raidId);
}

// The words for a hold notice, from the payload written when the hold changed.
export function holdFacts(
  payload: Record<string, unknown>,
  raidId: string,
  raidName: string
): IHoldFacts {
  return {
    itemName: textOf(payload.itemName, "an item"),
    heldFor: textOf(payload.heldFor, "a player"),
    setBy: textOf(payload.setBy, "a leader"),
    reason: nonEmptyText(payload.reason),
    raidName,
    raidId,
  };
}

// Whether the raid's soft reserves are still open to picks at nowMs (not locked by the leader or by the start time).
export function reservesUnlocked(raid: RaidRow, nowMs: number): boolean {
  return !reservesLocked({
    override: raid.reservesLock,
    startsAt: raid.startsAt.getTime(),
    now: nowMs,
  });
}
