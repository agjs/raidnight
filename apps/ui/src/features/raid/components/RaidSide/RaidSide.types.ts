import type { IRaidLoot } from "@/lib/loot/loot.types";
import type {
  IBossRequest,
  IPriorities,
  IRaidPlan,
  IReserveState
} from "@/lib/raid/Raid.types";

export type RaidSideDialog = "request" | "why" | null;

export interface IRaidSideProps {
  tab: "lineup" | "loot";
  plan: IRaidPlan;
  requests: IBossRequest[];
  isLeader: boolean;
  canChange: boolean;
  /** The raid is over: a leader's reminder and lock no longer apply. */
  ended: boolean;
  reserves: IReserveState;
  loot: IRaidLoot | undefined;
  onPickFromLoot: () => void;
}

export interface IRaidSideView {
  openRequests: IBossRequest[];
  isOwnRequestsShown: boolean;
  isLineUpMenuShown: boolean;
  isLootTab: boolean;
  dialog: RaidSideDialog;
  priorities: IPriorities | undefined;
  onRequestBoss: () => void;
  onAskWhy: () => void;
  onCloseDialog: () => void;
}
