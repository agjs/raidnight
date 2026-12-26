import type { IHold, IItem, IRaidLoot } from "@/lib/loot/loot.types";

export interface IHoldsNoticeProps {
  holds: IHold[];
  loot: IRaidLoot | undefined;
}

export interface IHeldItem {
  item: IItem;
  bossName: string;
}

export interface IHeldRow {
  hold: IHold;
  /** Null when the raid's loot does not list the item: its recorded name is shown instead. */
  found: IHeldItem | null;
  /** Null when the leader gave no reason. */
  reason: string | null;
}

export interface IHoldsNoticeView {
  title: string;
  rows: IHeldRow[];
}
