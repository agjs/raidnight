import type { ReactNode } from "react";

import type { IRaidLoot } from "@/lib/loot/loot.types";
import type { IRaidPlan, IReserveState } from "@/lib/raid/Raid.types";

import type { IPicksCardProps } from "@/features/raid/components/PicksCard/index";

export interface IPicksPanelProps {
  plan: IRaidPlan;
  loot: IRaidLoot | undefined;
  reserves: IReserveState;
  isLeader: boolean;
  inLootTab: boolean;
  onPickFromLoot: () => void;
  /** The line-up tab adds its own pieces to the two groups: actions under "You", boss requests under "Leading". */
  youExtra?: ReactNode;
  leaderExtra?: ReactNode;
  /** The reserve tools for leaders (remind, lock): they belong beside the loot, not beside the line-up. */
  leaderTools?: boolean;
}

export interface IPicksPanelView {
  card: IPicksCardProps;
  isLeadingShown: boolean;
  isLeaderCardShown: boolean;
  playersTotal: number;
  onRemind: () => void;
  onLock: () => void;
  onReopen: () => void;
}
