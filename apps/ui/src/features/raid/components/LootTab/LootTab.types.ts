import type { ICharacter } from "@/lib/character/Character.types";
import type { LootFilter, LootRow } from "@/lib/loot/loot";
import type { IRaidLoot } from "@/lib/loot/loot.types";
import type { IRaidPlan, IReserveState } from "@/lib/raid/Raid.types";

import type { ILootNavItem } from "@/features/raid/components/LootNav/index";
import type {
  ILootRowContext,
  ILootSection
} from "@/features/raid/components/LootResults/index";
import type { LootViewMode } from "@/features/raid/components/LootToolbar/index";

export interface ILootTabProps {
  plan: IRaidPlan;
  loot: IRaidLoot | undefined;
  character: ICharacter;
  reserves: IReserveState;
  /** Leader or admin, and the raid has not started: holds can be set and removed. */
  canHold: boolean;
}

export interface ILootTabView {
  filterItems: ILootNavItem[];
  kindItems: ILootNavItem[];
  query: string;
  onQueryChange: (query: string) => void;
  viewMode: LootViewMode;
  onViewModeChange: (viewMode: LootViewMode) => void;
  loot: IRaidLoot;
  rows: LootRow[];
  filter: LootFilter;
  specName: string;
  sections: ILootSection[];
  emptyText: string;
  rowContext: ILootRowContext;
  selling: LootRow | null;
  holding: LootRow | null;
  isConfirmed: boolean;
  onCloseSale: () => void;
  onCloseHold: () => void;
}
