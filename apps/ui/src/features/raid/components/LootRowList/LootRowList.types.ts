import type { LootRow } from "@/lib/loot/loot";

import type { ILootRowContext } from "@/features/raid/components/LootResults/index";
import type { LootViewMode } from "@/features/raid/components/LootToolbar/index";

export interface ILootRowListProps {
  rows: LootRow[];
  viewMode: LootViewMode;
  rowContext: ILootRowContext;
}
