import type { IHold } from "@/lib/loot/loot.types";

import type { ILootItemProps } from "@/features/raid/components/LootRowList/LootItems.types";

export type IItemActionsProps = ILootItemProps;

export interface IItemActionsView {
  hold: IHold | undefined;
  heldForYou: boolean;
  showReserve: boolean;
  ownedAction: {
    label: string;
    description: string;
    onClick: () => void;
  } | null;
  showHoldControls: boolean;
  releasePending: boolean;
  onRelease: () => void;
  onHold: () => void;
  onSell: () => void;
}
