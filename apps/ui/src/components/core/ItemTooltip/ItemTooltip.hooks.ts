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
  /** Pinned open, so its link to the item database can be reached; the link shows only then. */
  pinned: boolean;
  named: boolean;
  item: IItemTooltipProps["item"];
}

/** The name in its colour and the lines under it, from the item and the boss it drops from. */
export function useItemTooltip({
  item,
  bossName,
  pinned,
  nameless
}: IItemTooltipProps): IItemTooltipView {
  return {
    nameStyle: { color: itemColour(item.quality) },
    name: item.name,
    rows: tooltipRows(item, bossName),
    pinned: pinned === true,
    named: nameless !== true,
    item
  };
}
