import type { LootRow } from "@/lib/loot/loot";
import type { IRaidLoot } from "@/lib/loot/loot.types";
import type { IReserveState } from "@/lib/raid/Raid.types";

import type { LootViewMode } from "@/features/raid/components/LootToolbar/index";

export interface ILootSection {
  key: string;
  /** Null when the items are not split by boss. */
  heading: string | null;
  rows: LootRow[];
}

/** What every loot card and list row is given besides its own item. */
export interface ILootRowContext {
  raidId: string;
  cls: string;
  reserves: IReserveState;
  onToggleOwned?: (id: number) => void;
  loot: IRaidLoot;
  /** The signed-in player's id, as the server names players, or null. */
  you: string | null;
  holdable: boolean;
  onHold: (row: LootRow) => void;
  onSell: (row: LootRow) => void;
}

export interface ILootResultsProps {
  sections: ILootSection[];
  emptyText: string;
  viewMode: LootViewMode;
  rowContext: ILootRowContext;
}
