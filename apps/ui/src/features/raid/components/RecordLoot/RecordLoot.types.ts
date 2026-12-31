import type { IItem, IRaidLoot } from "@/lib/loot/loot.types";

import type {
  IRecordAward,
  IRecordPlayer
} from "@/features/raid/Raid.record.types";

export interface IRecordLootProps {
  /** The awards of the fights shown, already in the order they are listed. */
  awards: IRecordAward[];
  /** The raid's loot, for the item tooltips. */
  loot: IRaidLoot | undefined;
  /** The whole night is shown: the awards are headed by their boss. */
  whole: boolean;
}

export interface IRecordLootRow {
  key: string;
  itemName: string;
  /** The item as the raid's loot lists it. Null for a thing that is in no loot table. */
  known: { item: IItem; bossName: string } | null;
  player: IRecordPlayer;
  /** "Reserve roll, 87", "Held for them". Null when the item was just looted. */
  how: string | null;
  /** The other rolls, highest first: "Lumen 63 · Vexa 41". Null when nobody else rolled. */
  rolls: string | null;
}

export interface IRecordLootGroup {
  key: string;
  /** The boss's name, or the heading of what belongs to no boss. Null when one boss alone is shown. */
  title: string | null;
  rows: IRecordLootRow[];
}

export interface IRecordLootView {
  groups: IRecordLootGroup[];
  other: IRecordLootRow[];
  /** "Other items · 3". */
  otherLabel: string;
  isOtherOpen: boolean;
  onToggleOther: () => void;
  /** Said when there is nothing to list. */
  empty: string | null;
}
