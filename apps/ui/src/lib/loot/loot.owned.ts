import type { IItem, IRaidLoot } from "@/lib/loot/loot.types";

const PREFIX = "raidnight.owned.";

export function isOwned(item: IItem, loot: IRaidLoot): boolean {
  return item.wearing === true || loot.markedOwned?.has(item.id) === true;
}

export function readOwned(characterId: string | undefined): Set<number> {
  if (characterId === undefined) {
    return new Set();
  }

  try {
    const saved: unknown = JSON.parse(
      window.localStorage.getItem(PREFIX + characterId) ?? "[]"
    );

    const ids: unknown[] = Array.isArray(saved) ? saved : [];

    return new Set(ids.filter((id): id is number => Number.isSafeInteger(id)));
  } catch {
    return new Set();
  }
}

export function saveOwned(characterId: string, ids: ReadonlySet<number>): void {
  try {
    window.localStorage.setItem(PREFIX + characterId, JSON.stringify([...ids]));
  } catch {
    // When storage is blocked items stay hidden for this visit.
  }
}
