import type { CSSProperties } from "react";

import type {
  IItemTooltipProps,
  TooltipRow
} from "@/components/core/ItemTooltip/ItemTooltip.types";
import {
  itemColour,
  tooltipRows
} from "@/components/core/ItemTooltip/ItemTooltip.utils";

export interface IItemTooltipView {
  nameStyle: CSSProperties;
  name: string;
  rows: TooltipRow[];
}

/** The name in its colour and the lines under it, from the item and the boss it drops from. */
export function useItemTooltip({
  item,
  bossName
}: IItemTooltipProps): IItemTooltipView {
  return {
    nameStyle: { color: itemColour(item.quality) },
    name: item.name,
    rows: tooltipRows(item, bossName)
  };
}
