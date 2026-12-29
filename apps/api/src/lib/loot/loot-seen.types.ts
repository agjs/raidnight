/** One line of a raid's report: an item, and the boss it was looted from when the report knows it. */
export interface ILootedItem {
  itemId: number;
  itemName: string;
  bossId: number | null;
}

/** An item a report recorded that the raid's loot table lacks, kept for that raid from then on. */
export interface ISeenDrop {
  itemId: number;
  itemName: string;
  bossId: number;
  // how many lines of this report name it
  times: number;
}

export type SeenRefusal = "no_boss" | "not_loot" | "below_rare";

/** An item the loot table lacks that is not kept, and why. */
export interface ISkippedDrop {
  itemId: number;
  itemName: string;
  why: SeenRefusal;
}

export interface ISeenDrops {
  kept: ISeenDrop[];
  skipped: ISkippedDrop[];
}
