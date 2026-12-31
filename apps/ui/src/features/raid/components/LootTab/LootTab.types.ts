import type { ICharacter } from "@/lib/character/Character.types";
import type { LootFilter, LootRow } from "@/lib/loot/loot";
import type { IRaidLoot } from "@/lib/loot/loot.types";
import type { IRaidPlan, IReserveState } from "@/lib/raid/Raid.types";

import type { ILootNavItem } from "@/features/raid/components/LootNav/index";
import type {
  ILootRowContext,
  ILootSection
} from "@/features/raid/components/LootResults/index";
import type {
  IOwnedFilter,
  LootViewMode
} from "@/features/raid/components/LootToolbar/index";

export interface ILootTabProps {
  plan: IRaidPlan;
  loot: IRaidLoot | undefined;
  character: ICharacter;
  reserves: IReserveState;
  onToggleOwned?: (id: number) => void;
  /** Leader or admin, and the raid has not started: holds can be set and removed. */
  canHold: boolean;
  /** Open on everyone's reserves whatever the lock: for those who lead or help. Members get it once locked. */
  opensOnReserves: boolean;
}

export interface ILootTabView {
  /** Everyone's reserves are shown in place of the loot list. */
  isBoard: boolean;
  filterItems: ILootNavItem[];
  kindItems: ILootNavItem[];
  /** The player's reserves against their limit, as "1 of 2". */
  pickedText: string;
  owned: IOwnedFilter;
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
  /** Under a short list (best in slot, suggested): how many more items the player can reserve, and the way to them. */
  more: { text: string; onShow: () => void } | null;
  rowContext: ILootRowContext;
  selling: LootRow | null;
  holding: LootRow | null;
  isConfirmed: boolean;
  onCloseSale: () => void;
  onCloseHold: () => void;
}
