import type { KindId, LootFilter } from "@/lib/loot/loot";

import type { IconName } from "@/components/ui/Icon/index";

export interface ILootNavItem {
  /** A loot filter, a kind of item, or "board": everyone's reserves in place of the loot list. */
  key: LootFilter | KindId | "board";
  label: string;
  icon: IconName;
  count: number;
  isOn: boolean;
  onSelect: () => void;
}

export interface ILootNavProps {
  filterItems: ILootNavItem[];
  kindItems: ILootNavItem[];
}

export type INavButton = ILootNavItem;
