import type {
  IBossLoot,
  IItem,
  ILootRow,
  IRaidLoot,
  LootFilter
} from "@/lib/loot/loot.types";

/** The screens' rows for every item of the raid, from the survey the API returned with the loot. */
export function rowsOf(loot: IRaidLoot): ILootRow[] {
  return loot.bosses.flatMap((boss) => rowsOfBoss(boss));
}

function rowsOfBoss(boss: IBossLoot): ILootRow[] {
  return boss.items.map((item) => ({
    item,
    bossIndex: boss.bossIndex,
    bossName: boss.bossName,
    canEquip: item.canEquip,
    score: item.score,
    tag: item.tag,
    bestInSlot: item.bestInSlot,
    suggested: item.suggested
  }));
}

export function rowsFor(rows: ILootRow[], filter: LootFilter): ILootRow[] {
  if (filter === "all") {
    return rows;
  }

  if (filter === "bis") {
    return rows.filter((row) => row.bestInSlot);
  }

  if (filter === "suggested") {
    return rows.filter((row) => row.suggested);
  }

  return rows.filter((row) => row.canEquip);
}

/** One kind of item as a single list: grouped by slot in first-seen order, strongest first within a slot. */
export function sortForKind(rows: ILootRow[]): ILootRow[] {
  const slots = [...new Set(rows.map((row) => row.item.slot))];

  return [...rows].sort((a, b) => compareRows(a, b, slots));
}

function compareRows(a: ILootRow, b: ILootRow, slots: string[]): number {
  const bySlot = slots.indexOf(a.item.slot) - slots.indexOf(b.item.slot);

  if (bySlot !== 0) {
    return bySlot;
  }

  return b.score - a.score;
}

export function matchesSearch(item: IItem, query: string): boolean {
  const needle = query.trim().toLowerCase();

  if (needle === "") {
    return true;
  }

  return item.name.toLowerCase().includes(needle);
}
