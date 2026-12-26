import type { KindId, LootFilter } from "@/lib/loot/loot";

import type { IconName } from "@/components/ui/Icon/index";

export interface ILootNavItem {
  key: LootFilter | KindId;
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
