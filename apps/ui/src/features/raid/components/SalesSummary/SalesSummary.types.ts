import type { LootRow } from "@/lib/loot/loot";
import type { IRaidLoot } from "@/lib/loot/loot.types";

export interface ISalesSummaryProps {
  loot: IRaidLoot;
  rows: LootRow[];
}

export interface ISaleLine {
  id: string;
  /** The loot row of the item on sale, when the raid's loot lists it. */
  row: LootRow | undefined;
  itemName: string;
  stateText: string;
  proposedBy: string;
  priceText: string;
}

export interface ISalesSummaryView {
  lines: ISaleLine[];
  /** Null while nothing is past its vote. */
  totalText: string | null;
}
