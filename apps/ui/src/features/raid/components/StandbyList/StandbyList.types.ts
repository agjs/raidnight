import type { IRosterPlayer } from "@/lib/raid/Raid.types";

import type { ILineUpEdit } from "@/features/raid/components/LineUp/LineUpEdit.types";

export interface IStandbyListProps {
  /** The players signed up without a place on any boss. */
  players: IRosterPlayer[];
  edit: ILineUpEdit | null;
  onProfile: (id: string) => void;
}
