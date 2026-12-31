import type { ReactNode } from "react";

import type { IItem } from "@/lib/loot/loot.types";

export interface IPicksRowProps {
  item: IItem;
  bossName: string;
  /** Who else reserved the item, ready to follow the boss name. */
  wantedBy: string;
  /** How many of the player's reserves are on the item: 2 shows as a double. */
  times?: number;
  children?: ReactNode;
}
