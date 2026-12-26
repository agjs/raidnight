import type { IParty, IRosterPlayer } from "@/lib/raid/Raid.types";

import type { ILineUpEdit } from "@/features/raid/components/LineUp/LineUpEdit.types";

export interface ILineUpPartiesProps {
  parties: IParty[];
  players: IRosterPlayer[];
  bossIndex: number;
  edit: ILineUpEdit | null;
  onProfile: (id: string) => void;
}
