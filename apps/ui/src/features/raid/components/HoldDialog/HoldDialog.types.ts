import type { ChangeEvent } from "react";

import type { MemberStanding } from "@/lib/community/Community.types";
import type { ClassName } from "@/lib/game/Game.types";
import type { IItem, IRaidLoot } from "@/lib/loot/loot.types";

export interface IHoldDialogProps {
  raidId: string;
  item: IItem;
  bossName: string;
  loot: IRaidLoot;
  confirmed: boolean;
  /** Soft reserves on this item now, by other players and by the leader. */
  reservedCount: number;
  onClose: () => void;
}

export interface IHoldOption {
  id: string;
  name: string;
  cls: ClassName;
  colour: string;
  standing: MemberStanding;
  isChosen: boolean;
  onSelect: () => void;
}

export interface IHoldDialogView {
  options: IHoldOption[];
  hasNoMatch: boolean;
  isSomeExcluded: boolean;
  usableCount: number;
  isSearchShown: boolean;
  query: string;
  reason: string;
  note: string;
  errorMessage: string | null;
  isSubmitDisabled: boolean;
  submitLabel: string;
  onQueryChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onReasonChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: () => void;
}
