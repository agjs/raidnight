/*
 * What each spec is usually told to bring to a raid: flasks and elixirs, food, potions, weapon oils and stones.
 * Read from data/seed/consumables.json, which tools/consumables.py builds from the same site as the loot and
 * best-in-slot lists. The app only reads the file; nothing here calls an outside service.
 */
export interface IConsumableItem {
  known: boolean;
  id?: number | null;
  type?: string | null;
  icon?: string | null;
  use?: string | null;
  /** The profession that makes it; null when players do not craft it. */
  craft?: string | null;
  /** Where the source says it comes from, for the ones nobody crafts (a quest, a vendor, a drop). */
  source?: string | null;
}

/** The enchant the best-in-slot list picks for one gear slot, with its effect and who makes it or where it comes from. */
export interface IEnchant {
  slot: string;
  name: string;
  icon: string | null;
  text: string | null;
  craft: string | null;
  from: string | null;
}

/** What the source knows about one consumable, for the tooltip on a recipe's name. */
export interface IKnown {
  icon: string | null;
  use: string | null;
  type: string | null;
}

export interface IRow {
  options: string[];
  best?: string[];
  note?: string;
}

export interface IFile {
  source: string;
  fetched: string;
  groups: { key: string; label: string }[];
  specs: Record<string, Record<string, IRow[]>>;
  enchants?: Record<string, IEnchant[]>;
  catalogue?: Record<string, IKnown>;
  items: Record<string, IConsumableItem>;
}

export interface IConsumableGroup {
  key: string;
  label: string;
  rows: {
    note: string | null;
    options: { name: string; best: boolean; item: IConsumableItem }[];
  }[];
}

/** One enchant as the guide's slot list groups it: its details once, and every gear slot it goes on. */
export interface IEnchantEntry extends Omit<IEnchant, "slot"> {
  slots: string[];
}
