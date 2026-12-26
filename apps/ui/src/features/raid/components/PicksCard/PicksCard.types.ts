import type { IItem } from "@/lib/loot/loot.types";
import type { IReserveState } from "@/lib/raid/Raid.types";

export interface IPicksCardRow {
  item: IItem;
  bossName: string;
  wantedBy: string;
}

/** Below the picks: a way to the loot while it is open to you, or a line saying how the lock stands. */
export type PicksCardFoot =
  | { kind: "browse"; linkLabel: string; note: string }
  | { kind: "note"; note: string };

export interface IPicksCardProps {
  raidId: string;
  reserves: IReserveState;
  picked: IPicksCardRow[];
  suggested: IPicksCardRow[];
  emptyText: string | null;
  foot: PicksCardFoot;
  onPickFromLoot: () => void;
}
