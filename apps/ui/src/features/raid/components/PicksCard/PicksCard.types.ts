import type { IItem } from "@/lib/loot/loot.types";
import type { IReserveState } from "@/lib/raid/Raid.types";

export interface IPicksCardRow {
  item: IItem;
  bossName: string;
  wantedBy: string;
  /** How many of the player's reserves are on the item; absent means one. */
  times?: number;
}

/** Below the picks: a way to the loot while it is open to you, a line saying how the lock stands, or nothing. */
export type PicksCardFoot =
  | { kind: "browse"; linkLabel: string; note: string }
  | { kind: "note"; note: string }
  | { kind: "none" };

export interface IPicksCardProps {
  raidId: string;
  reserves: IReserveState;
  picked: IPicksCardRow[];
  suggested: IPicksCardRow[];
  emptyText: string | null;
  foot: PicksCardFoot;
  onPickFromLoot: () => void;
}
