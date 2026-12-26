import type { IItem } from "@/lib/loot/loot.types";

export interface IItemNameProps {
  item: IItem;
  bossName: string;
  /** `small` is the name in a tight row. */
  size?: "md" | "small";
  /** On a line of its own. */
  block?: boolean;
}
