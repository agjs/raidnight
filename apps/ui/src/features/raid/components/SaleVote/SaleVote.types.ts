import type { ISale } from "@/lib/loot/loot.types";

export interface ISaleVoteProps {
  sale: ISale;
  itemName: string;
  holdable: boolean;
  votePending: boolean;
  withdrawPending: boolean;
  onVoteYes: () => void;
  onVoteNo: () => void;
  onWithdraw: () => void;
}

export interface ISaleVoteView {
  price: string;
  note: string;
  noVotes: string;
  groupLabel: string;
  votedYes: boolean;
  votedNo: boolean;
}
