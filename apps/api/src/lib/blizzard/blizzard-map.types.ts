/** One line of an item's tooltip, as the game lays it out. `split` has a left and a right half. */
export type TipLine =
  | { kind: "gold" | "plain" | "green" | "dim"; text: string }
  | { kind: "split"; left: string; right: string };

export interface IEquippedRow {
  slot: string;
  blizzardItemId: number;
  name: string;
  itemLevel: number | null;
  quality: string | null;
  // how the item is worn, in Battle.net's word: "TWOHWEAPON", "CLOAK" ...
  inventoryType: string | null;
  enchant: string | null;
  tooltip: TipLine[];
  /** The item's numbers in our stat names (strength, defense, weapon_dps ...), and the kind of item ("Leather", "Mace"). */
  stats: Record<string, number>;
  itemType: string | null;
  unknownStats: string[];
}

export type MappedRow = IEquippedRow & {
  itemId: number | null;
  matched: boolean;
};

export interface IRecipeRow {
  profession: string;
  recipeId: number;
  name: string;
}

export interface ITalentSet {
  active: boolean;
  trees: { name: string; points: number }[];
}

export interface IProfessionRow {
  name: string;
  tier: string | null;
  skill: number | null;
  maxSkill: number | null;
}

export interface IMappingSummary {
  total: number;
  matched: number;
  unmatched: MappedRow[];
}
