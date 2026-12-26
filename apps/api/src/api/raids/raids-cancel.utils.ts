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
