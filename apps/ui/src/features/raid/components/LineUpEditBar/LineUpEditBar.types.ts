import type { IRosterPlayer } from "@/lib/raid/Raid.types";

import type { ILineUpEdit } from "@/features/raid/components/LineUp/LineUpEdit.types";

export interface ILineUpEditBarProps {
  edit: ILineUpEdit;
  players: IRosterPlayer[];
  drag?: boolean;
}

export interface ILineUpEditBarView {
  /** The player waiting for someone to swap with, if any. */
  swapName: string | null;
  hint: string;
  onCancel: () => void;
}
