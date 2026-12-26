import type { LootRow } from "@/lib/loot/loot";

import type { ILootDialogsProps } from "@/features/raid/components/LootDialogs/LootDialogs.types";
import { reservedCountOf } from "@/features/raid/components/LootDialogs/LootDialogs.utils";

export function useLootDialogs({
  loot,
  reserves,
  selling,
  holding
}: ILootDialogsProps) {
  const withCount = (row: LootRow | null) =>
    row === null
      ? null
      : {
          item: row.item,
          bossName: row.bossName,
          reservedCount: reservedCountOf(row.item.id, loot, reserves)
        };

  return { sale: withCount(selling), hold: withCount(holding) };
}
