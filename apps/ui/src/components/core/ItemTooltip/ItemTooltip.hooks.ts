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
  reference: string;
  rows: TooltipRow[];
  /** Pinned open, so its link to the item database can be reached; the link shows only then. */
  pinned: boolean;
  item: IItemTooltipProps["item"];
}

/** The name in its colour and the lines under it, from the item and the boss it drops from. */
export function useItemTooltip({
  item,
  bossName,
  pinned
}: IItemTooltipProps): IItemTooltipView {
  return {
    nameStyle: { color: itemColour(item.quality) },
    name: item.name,
    reference: `WoW: Forever · Item ${String(item.id)}`,
    rows: tooltipRows(item, bossName),
    pinned: pinned === true,
    item
  };
}
