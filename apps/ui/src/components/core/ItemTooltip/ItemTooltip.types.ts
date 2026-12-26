import type { IItem } from "@/lib/loot/loot.types";

export interface IItemTooltipProps {
  item: IItem;
  bossName: string;
}

export type TooltipRow =
  | { key: string; kind: "split"; left: string; right: string }
  | { key: string; kind: "line"; className: string; text: string };
