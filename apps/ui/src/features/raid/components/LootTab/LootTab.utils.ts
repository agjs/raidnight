import {
  type KindId,
  type LootFilter,
  type LootRow,
  kindOf,
  matchesSearch,
  sortForKind
} from "@/lib/loot/loot";

import type { IReserveBoard } from "@/features/raid/Raid.types";
import type { ILootSection } from "@/features/raid/components/LootResults/index";
import { COPY } from "@/features/raid/components/LootTab/LootTab.constants";

export function shownRows(
  rows: LootRow[],
  kind: KindId,
  query: string
): LootRow[] {
  return rows.filter(
    (row) =>
      (kind === "all" || kindOf(row.item) === kind) &&
      matchesSearch(row.item, query)
  );
}

/** Put comparable suggestions first. Otherwise keep the usual groups by boss or kind. */
export function sectionsOf(
  rows: LootRow[],
  bosses: { name: string }[],
  kind: KindId,
  filter: LootFilter
): ILootSection[] {
  if (rows.length === 0) {
    return [];
  }

  if (
    filter === "suggested" &&
    rows.some((row) => row.item.upgrade !== undefined)
  ) {
    const upgrades = rows.filter((row) => row.item.upgrade !== undefined);
    const others = rows.filter((row) => row.item.upgrade === undefined);

    return [
      {
        key: "upgrades",
        heading: COPY.upgrades,
        rows: upgrades.sort(
          (first, second) =>
            (second.item.upgrade?.percent ?? 0) -
            (first.item.upgrade?.percent ?? 0)
        )
      },
      { key: "other", heading: COPY.other, rows: others }
    ].filter((section) => section.rows.length > 0);
  }

  if (kind !== "all" || filter === "bis") {
    return [{ key: "sorted", heading: null, rows: sortForKind(rows) }];
  }

  const byBoss = bosses.map((boss, bossIndex) => ({
    key: String(bossIndex),
    heading: `${String(bossIndex + 1)} · ${boss.name}`,
    rows: rows.filter((row) => row.bossIndex === bossIndex)
  }));

  return [...byBoss, ...groupSections(rows, bosses.length)].filter(
    (section) => section.rows.length > 0
  );
}

/** What no one boss drops (any boss, then the trash): a section each after the last boss, under its own name. */
function groupSections(rows: LootRow[], bossCount: number): ILootSection[] {
  const after = rows.filter((row) => row.bossIndex >= bossCount);
  const indexes = [...new Set(after.map((row) => row.bossIndex))].sort(
    (first, second) => first - second
  );

  return indexes.map((bossIndex) => {
    const own = after.filter((row) => row.bossIndex === bossIndex);

    return {
      key: String(bossIndex),
      heading: own[0]?.bossName ?? "",
      rows: own
    };
  });
}

/** How many reserves the raid has in all: the count beside "Everyone's reserves". Zero until they have arrived. */
export function reserveCount(board: IReserveBoard | undefined): number {
  return (board?.players ?? []).reduce(
    (sum, player) => sum + player.itemIds.length,
    0
  );
}
