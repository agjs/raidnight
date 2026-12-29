import type { IItem } from "@/lib/loot/loot.types";

export interface IItemLinkProps {
  item: Pick<IItem, "link">;
  /** A line of words (the end of a tooltip) or a small mark (the corner of a card). */
  look: "line" | "mark";
}
