import { cn } from "@/lib/classnames/cn";
import { cardLines, dropLine } from "@/lib/loot/loot";

import { QUALITY_COLOUR } from "@/components/core/ItemTooltip/index";

import type {
  ILootCardProps,
  ILootCardView
} from "@/features/raid/components/LootCard/LootCard.types";
import {
  othersReserved,
  textOrNull
} from "@/features/raid/components/LootRowList/LootItems.utils";

export function useLootCard({
  row,
  loot,
  reserves
}: ILootCardProps): ILootCardView {
  const hold = loot.holds[row.item.id];
  const sale = loot.sales[row.item.id];

  return {
    className: cn(
      "flex flex-col gap-3 rounded-[14px] border border-transparent bg-panel p-4 text-[13.5px] leading-[1.45] text-fg-soft",
      reserves.picks.includes(row.item.id) && "border-brass",
      (hold !== undefined || sale !== undefined) && "border-brass",
      !row.canEquip && sale === undefined && "opacity-55"
    ),
    tag: textOrNull(row.tag),
    nameStyle: { color: QUALITY_COLOUR[row.item.quality] },
    lines: cardLines(row.item),
    dropLine: dropLine(row.item, row.bossName),
    others: othersReserved(loot, row),
    holdReason: textOrNull(hold?.reason)
  };
}
