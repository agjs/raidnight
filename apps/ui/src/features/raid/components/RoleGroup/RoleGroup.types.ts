import type { RaidRole } from "@/lib/game/Game.types";
import type { IRosterPlayer } from "@/lib/raid/Raid.types";

import type { LineUpGroup } from "@/features/raid/Raid.types";
import type { ILineUpEdit } from "@/features/raid/components/LineUp/LineUpEdit.types";

export interface ILineUpRoleGroup {
  /** The row of the line-up this is: what a player dropped on it is placed in. */
  group: LineUpGroup;
  label: string;
  /** The role an open place is drawn with. */
  openRole: RaidRole;
  need: number;
  members: { player: IRosterPlayer; role: RaidRole; note: string }[];
}

export interface IRoleGroupProps extends ILineUpRoleGroup {
  edit: ILineUpEdit | null;
  onProfile: (id: string) => void;
}
