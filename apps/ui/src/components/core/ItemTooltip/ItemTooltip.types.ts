import type { IItem } from "@/lib/loot/loot.types";

export interface IItemTooltipProps {
  item: IItem;
  bossName: string;
  /**
   * The tooltip is pinned open (a click or a tap on the name), so it can be reached: it then ends with a link
   * to the item's page in the item database, when the item has one.
   */
  pinned?: boolean;
  /** Leave the name out: the loot card prints it beside the picture and shows these lines as its body. */
  nameless?: boolean;
}

export type TooltipRow =
  | { key: string; kind: "split"; left: string; right: string }
  | { key: string; kind: "line"; className: string; text: string };
