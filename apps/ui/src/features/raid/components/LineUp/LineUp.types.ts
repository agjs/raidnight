import type { IRaidLoot } from "@/lib/loot/loot.types";
import type {
  IBelowBarPlayer,
  IEntryWaiting,
  ILineUpChange,
  IParty,
  IRaidBuffs,
  IRaidPlan,
  IRemovedPlayer,
  IReserveState,
  IRosterPlayer
} from "@/lib/raid/Raid.types";

import type { IBossHeaderProps } from "@/features/raid/components/BossHeader/BossHeader.types";
import type { IBossStripItem } from "@/features/raid/components/BossStrip/BossStrip.types";
import type {
  EditRole,
  ILineUpEdit,
  IOpenPlace
} from "@/features/raid/components/LineUp/LineUpEdit.types";
import type { ILineUpRoleGroup } from "@/features/raid/components/RoleGroup/RoleGroup.types";

/** A player a leader is about to take out of the raid: who the removal drawer names. */
export interface IRemoving {
  id: string;
  name: string;
}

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
  /** Signed up without a place on any boss. Only a leader's screen lists them. */
  standby: IRosterPlayer[];
  /** The players a leader took out of the raid. Only a leader's screen lists them. */
  removed: IRemovedPlayer[];
  /** The players under the raid's gear bar. Only a leader's screen lists them. */
  belowBar: IBelowBarPlayer[];
  /** The signed-up players who cannot enter yet. Only a leader's screen lists them. */
  entryWaiting: IEntryWaiting[];
  /** Opens the removal drawer for a player. */
  onRemove: (player: IRemoving) => void;
  /** The player whose removal drawer is open. */
  removing: IRemoving | null;
  onCloseRemoving: () => void;
  /** The open place whose sign-up drawer is open. */
  assigning: IOpenPlace | null;
  onCloseAssigning: () => void;
  bossName: string;
  raid: IRaidPlan["raid"];
  howText: string | null;
  showEditBar: boolean;
}
