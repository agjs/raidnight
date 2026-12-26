import type { ReactNode } from "react";

import type { IItem } from "@/lib/loot/loot.types";

export interface IPicksRowProps {
  item: IItem;
  bossName: string;
  /** Who else reserved the item, ready to follow the boss name. */
  wantedBy: string;
  children?: ReactNode;
}
