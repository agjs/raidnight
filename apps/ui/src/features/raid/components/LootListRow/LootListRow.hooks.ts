import { cn } from "@/lib/classnames/cn";
import { statSummary } from "@/lib/loot/loot";

import type {
  ILootListRowProps,
  ILootListRowView
} from "@/features/raid/components/LootListRow/LootListRow.types";
import { itemMeta } from "@/features/raid/components/LootListRow/LootListRow.utils";
import {
  othersReserved,
  textOrNull
} from "@/features/raid/components/LootRowList/LootItems.utils";

export function useLootListRow({
  row,
  loot
}: ILootListRowProps): ILootListRowView {
  return {
    className: cn(
      "relative flex min-h-[60px] w-full items-center gap-3 border-b border-hairline px-1 py-3 text-left text-fg-soft last:border-b-0 max-[700px]:flex-col max-[700px]:items-stretch max-[700px]:gap-2.5",
      !row.canEquip && "opacity-55"
    ),
    searchName: row.item.name.toLowerCase(),
    meta: itemMeta(row.item),
    stats: textOrNull(statSummary(row.item)),
    tag: textOrNull(row.tag),
    holdReason: textOrNull(loot.holds[row.item.id]?.reason),
    others: othersReserved(loot, row)
  };
}
