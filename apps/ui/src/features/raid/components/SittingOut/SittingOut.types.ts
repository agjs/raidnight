import type { IRosterPlayer } from "@/lib/raid/Raid.types";

import type { ILineUpEdit } from "@/features/raid/components/LineUp/LineUpEdit.types";

export interface ISittingOutProps {
  players: IRosterPlayer[];
  isGroupsView: boolean;
  edit: ILineUpEdit | null;
  onProfile: (id: string) => void;
}
