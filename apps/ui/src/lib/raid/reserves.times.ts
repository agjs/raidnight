import type { ITimes } from "@/lib/raid/reserves.types";

/* A double reserve lists its item (or its player) twice. These fold such a list back to one entry with a count. */

/** Each distinct entry once, in the order it first appears, with how many times it is listed. */
export function countedOnce<T>(
  list: readonly T[],
  keyOf: (entry: T) => number | string
): ITimes<T>[] {
  const counted = new Map<number | string, ITimes<T>>();

  for (const entry of list) {
    const key = keyOf(entry);
    const seen = counted.get(key);

    counted.set(key, { entry, times: (seen?.times ?? 0) + 1 });
  }

  return [...counted.values()];
}

/** How many of a player's picks are on one item. */
export function timesPicked(picks: readonly number[], itemId: number): number {
  return picks.filter((pick) => pick === itemId).length;
}

/** " ×2" after a name that stands for more than one reserve, nothing after one that stands for one. */
export function timesMark(times: number): string {
  return times > 1 ? ` ×${String(times)}` : "";
}
