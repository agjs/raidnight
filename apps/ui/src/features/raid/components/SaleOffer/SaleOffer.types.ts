import type { ISale } from "@/lib/loot/loot.types";

export interface ISaleOfferProps {
  sale: ISale;
  you: string | null;
  holdable: boolean;
  buyPending: boolean;
  soldPending: boolean;
  withdrawPending: boolean;
  onBuy: () => void;
  onClearBuyer: () => void;
  onMarkSold: () => void;
  onTakeOff: () => void;
}

export interface ISaleOfferView {
  stateLabel: string;
  price: string;
  message: string;
  showIfItDrops: boolean;
  showBuy: boolean;
  showLead: boolean;
  hasBuyer: boolean;
}
