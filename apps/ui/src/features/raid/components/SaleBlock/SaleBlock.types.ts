import type { ISale } from "@/lib/loot/loot.types";

import type { ILootItemProps } from "@/features/raid/components/LootRowList/LootItems.types";

export type ISaleBlockProps = Pick<
  ILootItemProps,
  "raidId" | "row" | "loot" | "you" | "holdable"
>;

export interface ISaleBlockView {
  sale: ISale | undefined;
  votePending: boolean;
  buyPending: boolean;
  soldPending: boolean;
  withdrawPending: boolean;
  onVoteYes: () => void;
  onVoteNo: () => void;
  onWithdraw: () => void;
  onClearBuyer: () => void;
  onTakeOff: () => void;
  onBuy: () => void;
  onMarkSold: () => void;
}
