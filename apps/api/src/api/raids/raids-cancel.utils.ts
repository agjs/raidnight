import {
  type IKept,
  type IKeptFacts,
  type IKeptHold,
  type IKeptReserve,
} from "./raids-cancel.types";
import { type RaidRow } from "./raids-detail.types";

export const whenOf = (raid: RaidRow) =>
  raid.startsAt.toISOString().replace("T", " ").slice(0, 16) + " UTC";

// The status a restored raid goes back to: the one it had when cancelled (older cancels without it: by confirmation).
export function statusToRestore(raid: RaidRow): "proposed" | "confirmed" {
  const prior = raid.statusBeforeCancel;

  if (prior === "proposed" || prior === "confirmed") {
    return prior;
  }

  return raid.confirmedAt ? "confirmed" : "proposed";
}

/*
 * The people told about a cancellation, as the decision record stored them. Null when the record holds no
 * list (an older record, or none at all): the caller then works the list out again.
 */
export function toldUserIdsOf(record: unknown): string[] | null {
  const told =
    typeof record === "object" && record !== null && "toldUserIds" in record
      ? record.toldUserIds
      : undefined;

  return Array.isArray(told)
    ? told.filter((userId): userId is string => typeof userId === "string")
    : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function listOf(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function keptReserveOf(row: Record<string, unknown>): IKeptReserve[] {
  const { characterId, itemId, at, times } = row;

  return typeof characterId === "string" &&
    typeof itemId === "number" &&
    typeof at === "string"
    ? [{ characterId, itemId, at, ...moreThanOnce(times) }]
    : [];
}

// A kept reserve says how many times only when it is a double: a single one is stored as it always was.
export function moreThanOnce(times: unknown): { times?: number } {
  return typeof times === "number" && times > 1 ? { times } : {};
}

function keptHoldOf(row: Record<string, unknown>): IKeptHold[] {
  const { itemId, characterId, reason, setByUserId, at } = row;

  if (
    typeof itemId !== "number" ||
    typeof characterId !== "string" ||
    typeof setByUserId !== "string" ||
    typeof at !== "string"
  ) {
    return [];
  }

  return [
    {
      itemId,
      characterId,
      reason: typeof reason === "string" ? reason : null,
      setByUserId,
      at,
    },
  ];
}

/*
 * The soft reserves and holds a cancel kept, as its decision record stored them. Empty for a record without
 * them: a raid cancelled before they were kept, which has nothing to bring back.
 */
export function keptOf(record: unknown): IKept {
  const kept = isRecord(record) && isRecord(record.kept) ? record.kept : {};

  return {
    reserves: listOf(kept.reserves).flatMap(keptReserveOf),
    holds: listOf(kept.holds).flatMap(keptHoldOf),
  };
}

/*
 * What of it is still valid when the raid is restored. A hold or reserve is dropped when its player is not in the
 * community, its item does not drop in the raid, or (a hold) the leader who set it is gone. A reserve is also
 * dropped when its item is held, and each player keeps their earliest picks up to the raid's limit as it is now.
 */
export function validKept(kept: IKept, facts: IKeptFacts): IKept {
  const stillHere = (entry: { characterId: string; itemId: number }) =>
    facts.characterIds.has(entry.characterId) &&
    facts.itemIds.has(entry.itemId);
  const holds = kept.holds.filter(
    (hold, index, all) =>
      stillHere(hold) &&
      facts.userIds.has(hold.setByUserId) &&
      all.findIndex((other) => other.itemId === hold.itemId) === index
  );
  const held = new Set(holds.map((hold) => hold.itemId));
  const open = kept.reserves.filter(
    (reserve, index, all) =>
      stillHere(reserve) &&
      !held.has(reserve.itemId) &&
      all.findIndex(
        (other) =>
          other.characterId === reserve.characterId &&
          other.itemId === reserve.itemId
      ) === index
  );
  // a double reserve counts as two of the player's picks
  const reserves = open.filter(
    (reserve, index) =>
      open
        .slice(0, index)
        .filter((other) => other.characterId === reserve.characterId)
        .reduce((sum, other) => sum + (other.times ?? 1), 0) +
        (reserve.times ?? 1) <=
      facts.reserveLimit
  );

  return { reserves, holds };
}

/** The time a kept row was first made; now when the stored text is not a date. */
export function keptDate(at: string, now: number): Date {
  const time = Date.parse(at);

  return new Date(Number.isNaN(time) ? now : time);
}
