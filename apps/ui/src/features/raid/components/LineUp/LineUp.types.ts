import type { IRaidLoot } from "@/lib/loot/loot.types";
import type {
  ILineUpChange,
  IParty,
  IRaidBuffs,
  IRaidPlan,
  IReserveState,
  IRosterPlayer
} from "@/lib/raid/Raid.types";

import type { IBossHeaderProps } from "@/features/raid/components/BossHeader/BossHeader.types";
import type { IBossStripItem } from "@/features/raid/components/BossStrip/BossStrip.types";
import type {
  EditRole,
  ILineUpEdit
} from "@/features/raid/components/LineUp/LineUpEdit.types";
import type { ILineUpRoleGroup } from "@/features/raid/components/RoleGroup/RoleGroup.types";

/** How the line-up is shown: by role, or as the in-game parties. */
export type LineUpMode = "roles" | "groups";

export interface ILineUpProps {
  plan: IRaidPlan;
  loot: IRaidLoot | undefined;
  reserves: IReserveState;
  /** Who may edit the line-up: leaders all of it, helpers the in-game groups. Null for members. */
  editRole: EditRole | null;
}

/** Everything the line-up draws. Null when the raid has no bosses. */
export interface ILineUpView {
  gridClassName: string;
  stripItems: IBossStripItem[];
  header: IBossHeaderProps;
  changes: ILineUpChange[] | null;
  showParties: boolean;
  parties: IParty[];
  buffs: IRaidBuffs;
  players: IRosterPlayer[];
  bossIndex: number;
  roleGroups: ILineUpRoleGroup[];
  onProfile: (id: string) => void;
  /** Null outside edit mode, so the parts draw as plain frames. */
  activeEdit: ILineUpEdit | null;
  /** The edit state as it is, for the bar that says what to do next. */
  edit: ILineUpEdit;
  isGroupsView: boolean;
  sitting: IRosterPlayer[];
  howText: string | null;
  showEditBar: boolean;
}
