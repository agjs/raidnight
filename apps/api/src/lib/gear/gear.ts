import { requireAt } from "../collections/require";
import {
  ENCHANT_STAT,
  PAWN_KEY,
  PRIMARY_STATS,
  RANGED_TYPES,
} from "./gear.constants";
import { type IGearItem } from "./gear.types";

interface IStatAmount {
  stat: string;
  amount: number;
}

interface IItemValue {
  value: number;
  unmapped: string[];
}

// Which dps weight applies to a weapon: a ranged weapon uses RangedDps, anything else MeleeDps.
function dpsKey(item: IGearItem): string {
  return RANGED_TYPES.test(`${item.slot} ${item.type ?? ""}`)
    ? "RangedDps"
    : "MeleeDps";
}

// The weight key a stat of an item is scored with, or undefined when the stat has no mapping.
function weightKeyOf(item: IGearItem, stat: string): string | undefined {
  return stat === "weapon_dps" ? dpsKey(item) : PAWN_KEY[stat];
}

function numericStatsOf(item: IGearItem): IStatAmount[] {
  return Object.entries(item.stats).flatMap(([stat, amount]) =>
    typeof amount === "number" ? [{ stat, amount }] : []
  );
}

export function itemValue(
  item: IGearItem,
  weights: Record<string, number>
): IItemValue {
  const stats = numericStatsOf(item);

  const value = stats.reduce((sum, { stat, amount }) => {
    const key = weightKeyOf(item, stat);

    return key === undefined ? sum : sum + amount * (weights[key] ?? 0);
  }, 0);

  const unmapped = stats
    .filter(({ stat }) => weightKeyOf(item, stat) === undefined)
    .map(({ stat }) => stat);

  return { value, unmapped };
}

// The character's score: the sum over the equipped items. `unmapped` lists the stats that were left out.
export function gearScoreOf(
  items: IGearItem[],
  weights: Record<string, number>
): { score: number; unmapped: string[] } {
  const valued = items.map((item) => itemValue(item, weights));
  const score = valued.reduce((sum, { value }) => sum + value, 0);
  const unmapped = new Set(valued.flatMap(({ unmapped: left }) => left));

  return { score: Math.round(score), unmapped: [...unmapped].sort() };
}

// Reads "Stat +N" or "+N Stat" from one part of an enchant line; undefined for any other wording.
function statAmountOf(
  part: string
): { name: string; amount: number } | undefined {
  const trimmed = part.trim();
  const match =
    /^([a-z ]+?) \+(\d+)$/i.exec(trimmed) ??
    /^\+(\d+) ([a-z ]+)$/i.exec(trimmed);

  if (match === null) {
    return undefined;
  }

  const first = requireAt(match, 1, "the first capture");
  const second = requireAt(match, 2, "the second capture");

  return /^\d/.test(first)
    ? { name: second, amount: Number(first) }
    : { name: first, amount: Number(second) };
}

// The stats one part of an enchant line adds. A part we cannot read adds nothing.
function contributionsOf(part: string): IStatAmount[] {
  const statAmount = statAmountOf(part);

  if (statAmount === undefined) {
    return [];
  }

  const stat = ENCHANT_STAT[statAmount.name.trim().toLowerCase()];

  if (stat === undefined) {
    return [];
  }

  const stats = stat === "all_stats" ? PRIMARY_STATS : [stat];

  return stats.map((name) => ({ stat: name, amount: statAmount.amount }));
}

function addAmounts(
  totals: Record<string, number>,
  { stat, amount }: IStatAmount
): Record<string, number> {
  return { ...totals, [stat]: (totals[stat] ?? 0) + amount };
}

/**
 * The stats an enchant adds, read from its line. Only "Stat +N" and "+N Stat" parts are counted; anything else
 * (a proc, a wording we do not know) adds nothing, never a guess.
 */
export function enchantStats(line: string | null): Record<string, number> {
  if (line === null || line === "") {
    return {};
  }

  const parts = line.split(/\s*(?:;|,| and )\s*/i);

  return parts.flatMap(contributionsOf).reduce(addAmounts, {});
}

/** A worn item as the game reported it, ready for scoring: its own stats plus what its enchant adds. */
export function wornItem(row: {
  slot: string;
  itemType: string | null;
  stats: Record<string, number>;
  enchant: string | null;
}): IGearItem {
  const stats = Object.entries(enchantStats(row.enchant)).reduce(
    (total, [stat, amount]) => addAmounts(total, { stat, amount }),
    { ...row.stats }
  );

  return { slot: row.slot, type: row.itemType, stats };
}
