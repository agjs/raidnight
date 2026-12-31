import type { ClassName } from "@/lib/game/Game.types";

/**
 * Types of the loot screens: the filters, the kinds of item, and the rows and lines the screens draw.
 */

export type LootFilter = "bis" | "suggested" | "usable" | "all";

export type KindId =
  "all" | "armor" | "weapon" | "jewel" | "trinket" | "token" | "other";

/** The kinds that hold item slots; "all" and "other" hold none of their own. */
export type SlotKind = Exclude<KindId, "all" | "other">;

export interface ILootRow {
  item: IItem;
  bossIndex: number;
  bossName: string;
  canEquip: boolean;
  score: number;
  /** Set on the strongest one or two pieces per slot, the tier tokens, and best-in-slot pieces. */
  tag: string | null;
  bestInSlot: boolean;
  suggested: boolean;
}

/** Kept under the name the screens already import. */
export type LootRow = ILootRow;

export type TooltipLine =
  | { kind: "gold" | "plain" | "green" | "muted"; text: string }
  | { kind: "split"; left: string; right: string };

export interface ICardLines {
  what: string;
  weapon: string | null;
  stats: string[];
  effects: string[];
  notes: string[];
}

export interface ISlotScore {
  id: number;
  score: number;
}

export interface IItem {
  id: number;
  name: string;
  /** Equipped, or a token for a piece already equipped, according to the game. */
  wearing?: boolean;
  /** "unknown" for an item only seen in a raid that no table describes. */
  quality:
    "epic" | "rare" | "uncommon" | "legendary" | "common" | "poor" | "unknown";
  /** Where it is worn, or for what is not gear its kind: bag, quest, mount, recipe, material, other. */
  slot: string;
  type: string | null;
  ilvl: number | null;
  /** Lower-case class names that can equip it. */
  classes: string[];
  bind: string | null;
  set: string | null;
  /** Flattened stats; numbers are stat values, strings are effect lines. */
  stats: Record<string, number | string>;
  level: number | null;
  /** The name of the game's picture for the item. */
  icon?: string | null;
  /** The item's page in the item database, from the loot data. Absent or null: the item has none. */
  link?: string | null;
  /** Capitalised class names when the item is limited to some classes. */
  only?: ClassName[];
  unique?: string;
  /** Drops from the trash or from any boss, not from one boss: the name beside it is that group's. */
  fromGroup?: true;
  /** Recorded in a raid's report; the published loot table does not have it. */
  seen?: true;
}

/** What the server works out for the signed-in character about one item. */
export interface ILootSurvey {
  canEquip: boolean;
  score: number;
  tag: string | null;
  /** Among the strongest one or two pieces for the slot, a tier token, or best in slot. */
  suggested: boolean;
  bestInSlot: boolean;
}

export type LootEntry = IItem & ILootSurvey;

export interface IBossLoot {
  bossIndex: number;
  bossName: string;
  items: LootEntry[];
}

export interface IRaidLoot {
  raidId: string;
  bosses: IBossLoot[];
  /** Extra items the character marked as owned in this browser. */
  markedOwned?: ReadonlySet<number>;
  /** Other players who reserved each item, by item id. */
  reservedBy: Record<number, string[]>;
  /** Held items, by item id. A held item has no soft reserves. */
  holds: Record<number, IHold>;
  /** Items the raid is voting on selling, sells or has sold, by item id. */
  sales: Record<number, ISale>;
  /** The spec's best-in-slot list: how many pieces it has, and how many drop in this raid. */
  bestInSlot: { total: number; inRaid: number };
  /** The game has told us what the character wears, so suggestions are only what beats it. */
  wornKnown: boolean;
}

/** An item the raid sells instead of handing out. Everyone in the raid sees the price and the counts. */
export interface ISale {
  id: string;
  itemId: number;
  itemName: string;
  /** In gold. */
  price: number;
  note: string | null;
  status: "voting" | "for_sale" | "rejected" | "sold";
  proposedBy: string;
  yes: number;
  no: number;
  /** How many players in the raid may vote, and how many yes votes put it up for sale. */
  voters: number;
  needed: number;
  myVote: boolean | null;
  canVote: boolean;
  buyer: { playerId: string; name: string } | null;
}

/** An item held for one player by a leader (a hard reserve). Nobody can soft-reserve a held item. */
export interface IHold {
  itemId: number;
  itemName: string;
  /** The player it is held for, as RosterPlayer.id and Member.id name them. */
  playerId: string;
  heldFor: string;
  reason: string | null;
  setBy: string;
}

/** Stat weights for one spec, keyed by Pawn stat name (e.g. "Strength", "CritRating"). */
export type StatWeights = Record<string, number>;
