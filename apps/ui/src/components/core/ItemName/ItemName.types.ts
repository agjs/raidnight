import type { ReactNode } from "react";

import type { IItem } from "@/lib/loot/loot.types";

export interface IItemNameProps {
  item: IItem;
  bossName: string;
  /** `small` is the name in a tight row. */
  size?: "md" | "small" | "card";
  /** Keep the picture and name in one button so a keyboard reaches each item just once. */
  picture?: ReactNode;
  /** On a line of its own. */
  block?: boolean;
}
