export interface ILootItem {
  id: number;
  name: string;
  slot: string;
  classes: string[];
  onlyClasses: string[] | null;
  stats: Record<string, number | string>;
  bossPosition: number;
}

export interface ILootRow {
  itemId: number;
  bossPosition: number;
  canUse: boolean;
  score: number;
  tag: string | null;
  best: boolean;
  bestInSlot: boolean;
  wearing: boolean;
  upgrade: { percent: number; over: string } | null;
}

/** What the character has on, as the game reports it: its slot there, our item id when we know the item, and its numbers. */
export interface IWorn {
  slot: string;
  itemId: number | null;
  name: string;
  stats: ILootItem["stats"] | null;
}

/** Counts for a spec's best-in-slot list: its size, and how many of its pieces drop in the raid. */
export interface IBisSummary {
  total: number;
  inRaid: number;
}
