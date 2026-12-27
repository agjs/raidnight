import type { ICharacter } from "@/lib/character/Character.types";
import type { Permissions } from "@/lib/community/permissions";
import type { IRaidLoot } from "@/lib/loot/loot.types";
import type {
  IBossRequest,
  IRaidPlan,
  IRaidRef,
  IReserveState
} from "@/lib/raid/Raid.types";

import type { RaidStanding } from "@/features/raid/components/AnswerActions/index";
import type { RaidTab } from "@/features/raid/components/RaidTabs/index";

export interface IRaidPageView {
  raidId: string;
  tab: RaidTab;
  can: Permissions;
  plan: IRaidPlan;
  loot: IRaidLoot | undefined;
  character: ICharacter;
  reserves: IReserveState;
  requests: IBossRequest[];
  /** This raid as the raid list names it, while its attendance tab is open. */
  attendanceRaid: IRaidRef | undefined;
  played: boolean;
  isLeader: boolean;
  /** Leader or admin, and the raid has not started: holds can be set and removed. */
  canHold: boolean;
  editRole: "leader" | "helper" | null;
  standing: RaidStanding;
  /** More than one raid to step through. */
  hasStepper: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onSelectTab: (tab: RaidTab) => void;
  onPickFromLoot: () => void;
  isAnswerPending: boolean;
  onAnswerIn: () => void;
  onAnswerOut: () => void;
  isCantOpen: boolean;
  onOpenCant: () => void;
  onCloseCant: () => void;
  isAddonOpen: boolean;
  onOpenAddon: () => void;
  /** Copies the invite link that opens this raid. Null for everyone who does not have the community's invite. */
  onCopyInvite: (() => void) | null;
  onCloseAddon: () => void;
}
