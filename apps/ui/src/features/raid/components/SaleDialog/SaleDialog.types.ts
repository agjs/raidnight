import type { ChangeEvent } from "react";

import type { IItem } from "@/lib/loot/loot.types";

export interface ISaleDialogProps {
  raidId: string;
  item: IItem;
  bossName: string;
  reservedCount: number;
  onClose: () => void;
}

export interface ISaleDialogView {
  price: string;
  note: string;
  submitLabel: string;
  isSubmitDisabled: boolean;
  freedText: string;
  errorMessage: string | null;
  handlePriceChange: (event: ChangeEvent<HTMLInputElement>) => void;
  handleNoteChange: (event: ChangeEvent<HTMLInputElement>) => void;
  handleSubmit: () => void;
}
