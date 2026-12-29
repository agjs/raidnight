import type { IParty, IRosterPlayer } from "@/lib/raid/Raid.types";

import type { ILineUpEdit } from "@/features/raid/components/LineUp/LineUpEdit.types";

export interface ILineUpPartiesProps {
  parties: IParty[];
  players: IRosterPlayer[];
  bossIndex: number;
  edit: ILineUpEdit | null;
  /** How many players the raid takes: a leader sees the next group's first seat while there is room for one. */
  raidSize?: number;
  onProfile: (id: string) => void;
}
