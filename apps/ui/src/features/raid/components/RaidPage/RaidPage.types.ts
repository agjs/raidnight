import type { ReactNode } from "react";

import type { ICharacter } from "@/lib/character/Character.types";
import type { Permissions } from "@/lib/community/permissions";
import type { IRaidLoot } from "@/lib/loot/loot.types";
import type {
  IBossRequest,
  IRaidPlan,
  IRaidRef,
  IRaidTeams,
  IReserveState
} from "@/lib/raid/Raid.types";
import type { IUnreachable } from "@/lib/reach/Reach.types";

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
  /** The raid is over: ended by a leader, or by the planner after the grace. Its page is a record. */
  played: boolean;
  /** The raid is over or has a report from the addon: the Record tab is offered. */
  hasRecord: boolean;
  /** For leaders, before the raid starts: the players the bot cannot message. Undefined for everyone else. */
  reach: IUnreachable | undefined;
  /** The held items are shown above the tab's content. The loot tab places them itself. */
  hasHoldsNotice: boolean;
  /** A leader, on a raid that is not over: boss requests are theirs to answer. */
  hasRequestsToAnswer: boolean;
  /** The raid has started and nobody has ended it yet. */
  live: boolean;
  /** Opens the drawer that ends the raid. Null unless the raid is live and the viewer leads it. */
  onEnd: (() => void) | null;
  /** Opens the drawer that asks the community for players. Null unless the server says the raid misses some. */
  onCall: (() => void) | null;
  /** Opens the drawer that makes two teams of the raid. Null unless the server says it can be split. */
  onSplit: (() => void) | null;
  /** More players signed up than the raid has places. */
  isOverfull: boolean;
  /** The teams of a raid that was split. Null for a raid with one team. */
  teams: IRaidTeams | null;
  isSplitOpen: boolean;
  onOpenSplit: () => void;
  onCloseSplit: () => void;
  /** Opens the drawer that plans the raid's next night. Null unless the server says it can be continued. */
  onContinue: (() => void) | null;
  /** Opens the drawer that sets the gear this raid asks for. Null unless the viewer leads a raid that is not over. */
  /** Opens the leader's drawer for this raid; null for everyone else and once the raid is over. */
  onRun: (() => void) | null;
  isRunOpen: boolean;
  onCloseRun: () => void;
  isLeader: boolean;
  /** Leader or admin, and the raid has not started: holds can be set and removed. */
  canHold: boolean;
  editRole: "leader" | "helper" | null;
  standing: RaidStanding;
  /** More than one raid to step through. */
  hasStepper: boolean;
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onSelectTab: (tab: RaidTab) => void;
  /** Opens the Record tab: where a leader lands after saving the addon's report. */
  onOpenRecord: () => void;
  onPickFromLoot: () => void;
  isAnswerPending: boolean;
  onAnswerIn: () => void;
  onAnswerOut: () => void;
  isCantOpen: boolean;
  onOpenCant: () => void;
  onCloseCant: () => void;
  isEndOpen: boolean;
  onOpenEnd: () => void;
  onCloseEnd: () => void;
  isCallOpen: boolean;
  onOpenCall: () => void;
  onCloseCall: () => void;
  isContinueOpen: boolean;
  onOpenContinue: () => void;
  onCloseContinue: () => void;
  /** The loot tab opens on everyone's reserves whatever the lock: the viewer leads or helps. */
  opensOnReserves: boolean;
  /** How often the reader pressed "Change your reserves": after one, the loot tab opens on the loot to pick from. */
  pickRequests: number;
  isAddonOpen: boolean;
  onOpenAddon: () => void;
  /** Copies the raid's own link, which invites while the raid is open. Null once the raid is over or cancelled. */
  onCopyLink: (() => void) | null;
  /** The row of tools beside the tabs has something in it: the leader's tools, or the raid's link for a member. */
  hasTools: boolean;
  onCloseAddon: () => void;
}

export interface IRaidPageProps {
  /** A leader's controls for this raid, as a drawer: called with what closes it. */
  runDrawer?: (close: () => void) => ReactNode;
}
