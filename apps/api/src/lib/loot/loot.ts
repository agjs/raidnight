import { LOOT_CATEGORIES, STAT_TO_WEIGHT, WORN_SLOTS } from "./loot.constants";
import {
  type IBisSummary,
  type ILootItem,
  type ILootRow,
  type IWorn,
} from "./loot.types";
import { usableBy } from "../reserves/reserves";
import { groupBy } from "../collections/group-by";

const TOKEN_SLOT = "token";
const NOT_GEAR = "other";
const TOP_SUGGESTIONS = 2;
const UPGRADE_SHARE_OF_TOP = 0.8;

// A row being decided: the public fields plus the slot, which the caller does not see.
interface IDraftRow extends ILootRow {
  slot: string;
}

interface ISlotDecision {
  best: boolean;
  tag: string;
}

export function categoryOf(slot: string): string {
  return (
    LOOT_CATEGORIES.find((category) =>
      category.slots.some((known) => known === slot)
    )?.key ?? NOT_GEAR
  );
}

function weaponWeightKey(slot: string): string {
  return ["ranged", "thrown"].includes(slot) ? "RangedDps" : "MeleeDps";
}

/*
 * The weighted points one stat of an item gives. A spell-power line counts once for each spell stat the item
 * does not already name on its own.
 */
function contributionsOfStat(
  item: Pick<ILootItem, "slot" | "stats">,
  stat: string,
  amount: number,
  weights: Record<string, number>
): number[] {
  if (stat === "weapon_dps") {
    return [amount * (weights[weaponWeightKey(item.slot)] ?? 0)];
  }

  if (stat === "spell_power") {
    const damage =
      "spell_damage" in item.stats ? [] : [amount * (weights.SpellDamage ?? 0)];
    const healing =
      "spell_healing" in item.stats ? [] : [amount * (weights.Healing ?? 0)];

    return [...damage, ...healing];
  }

  const weightKey = STAT_TO_WEIGHT[stat];

  return weightKey === undefined ? [] : [amount * (weights[weightKey] ?? 0)];
}

export function statScore(
  item: Pick<ILootItem, "slot" | "stats">,
  weights: Record<string, number>
): number {
  return Object.entries(item.stats)
    .flatMap(([stat, amount]) =>
      typeof amount === "number"
        ? contributionsOfStat(item, stat, amount, weights)
        : []
    )
    .reduce((total, contribution) => total + contribution, 0);
}

// Two-handers need the main hand; the off hand adds to it when it is worn too.
function twoHandScore(scores: (number | null)[]): number | null {
  const mainHand = scores.at(0) ?? null;
  const offHand = scores.at(1) ?? 0;

  return mainHand === null ? null : mainHand + offHand;
}

/**
 * The score a drop has to beat in its slot: what is worn there now. Null when the slot is unknown or empty.
 *  With two places (rings) it is the weaker one; a two-hander has to beat both hands together.
 */
export function wornScore(
  slot: string,
  worn: readonly IWorn[],
  weights: Record<string, number>
): number | null {
  const places = WORN_SLOTS[slot];

  if (places === undefined) {
    return null;
  }

  const scores = places.map((place) => {
    const piece = worn.find((wornPiece) => wornPiece.slot === place);

    return piece?.stats
      ? statScore({ slot, stats: piece.stats }, weights)
      : null;
  });

  if (slot === "two-hand") {
    return twoHandScore(scores);
  }

  if (scores.includes(null)) {
    return null;
  }

  return Math.min(...scores.filter((score) => score !== null));
}

function initialTagOf(wearing: boolean, bestInSlot: boolean): string | null {
  if (wearing) {
    return "You wear this";
  }

  return bestInSlot ? "Best in slot" : null;
}

function draftOf(
  item: ILootItem,
  character: { class: string; weights: Record<string, number> },
  bestIds: ReadonlySet<number>,
  wornIds: ReadonlySet<number>
): IDraftRow {
  const canUse = usableBy(item, character.class);
  const bestInSlot = canUse && bestIds.has(item.id);
  const wearing = wornIds.has(item.id);

  return {
    wearing,
    itemId: item.id,
    bossPosition: item.bossPosition,
    canUse,
    score: canUse ? statScore(item, character.weights) : 0,
    tag: initialTagOf(wearing, bestInSlot),
    // a piece already worn is never suggested, not even a best-in-slot one
    best: bestInSlot && !wearing,
    bestInSlot,
    slot: item.slot,
  };
}

// A tier token on the best-in-slot list says which piece it turns into.
function tokenDecision(
  row: IDraftRow,
  becomes: ReadonlyMap<number, string> | undefined
): ISlotDecision {
  const turnsInto = row.bestInSlot ? (becomes?.get(row.itemId) ?? "") : "";

  return {
    best: true,
    tag: turnsInto === "" ? "Your tier token" : `Best in slot: ${turnsInto}`,
  };
}

function upgradeTitle(
  rank: number,
  slot: string,
  floor: number | null
): string {
  const label = rank === 0 ? "Best" : "2nd best";

  return floor === null ? `${label} ${slot}` : `${label} upgrade: ${slot}`;
}

// The rows of one slot that may be suggested: not worn, and beating the piece worn there when that is known.
/* Highest score first; equal scores keep the lower item id first. */
function bestFirst(left: IDraftRow, right: IDraftRow): number {
  const byScore = right.score - left.score;

  return byScore === 0 ? left.itemId - right.itemId : byScore;
}

function candidatesOf(rows: IDraftRow[], floor: number | null): IDraftRow[] {
  return rows
    .filter((row) => !row.wearing && (floor === null || row.score > floor))
    .sort(bestFirst);
}

function slotDecisions(
  slot: string,
  rows: IDraftRow[],
  character: {
    weights: Record<string, number>;
    worn: readonly IWorn[];
    becomes?: ReadonlyMap<number, string>;
  }
): [IDraftRow, ISlotDecision][] {
  if (slot === TOKEN_SLOT) {
    return candidatesOf(rows, null).map((row) => [
      row,
      tokenDecision(row, character.becomes),
    ]);
  }

  // what is not gear (a quest item, a bag, a recipe) is never a suggestion: it is no upgrade
  if (categoryOf(slot) === NOT_GEAR) {
    return [];
  }

  const floor = wornScore(slot, character.worn, character.weights);
  const candidates = candidatesOf(rows, floor);
  const top = candidates[0]?.score ?? 0;

  return candidates.flatMap((row, rank): [IDraftRow, ISlotDecision][] => {
    const isUpgrade =
      !row.bestInSlot &&
      top > 0 &&
      rank < TOP_SUGGESTIONS &&
      row.score >= top * UPGRADE_SHARE_OF_TOP;

    return isUpgrade
      ? [[row, { best: true, tag: upgradeTitle(rank, slot, floor) }]]
      : [];
  });
}

/*
 * surveyLoot: each item the character can use, scored by its spec weights, and the best one or two per slot
 * tagged. A usable best-in-slot item is always suggested and tagged "Best in slot"; tier tokens keep their own tag.
 */
export function surveyLoot(
  items: readonly ILootItem[],
  character: {
    class: string;
    weights: Record<string, number>;
    bestInSlot?: ReadonlySet<number>;
    worn?: readonly IWorn[];
    becomes?: ReadonlyMap<number, string>;
  }
): ILootRow[] {
  const bestIds = character.bestInSlot ?? new Set<number>();
  const worn = character.worn ?? [];
  const wornIds = new Set(
    worn.flatMap((piece) => (piece.itemId === null ? [] : [piece.itemId]))
  );
  const drafts = items.map((item) =>
    draftOf(item, character, bestIds, wornIds)
  );
  const usable = drafts.filter((draft) => draft.canUse);
  const decisions = new Map<IDraftRow, ISlotDecision>(
    [...groupBy(usable, (draft) => draft.slot)].flatMap(([slot, rows]) =>
      slotDecisions(slot, rows, { ...character, worn })
    )
  );

  return drafts.map((draft) => {
    const { slot: _slot, ...row } = draft;
    const decision = decisions.get(draft);

    return decision === undefined ? row : { ...row, ...decision };
  });
}

// Counts for the spec's whole best-in-slot list, and how many of its pieces drop in this raid.
export function bisSummary(
  list: readonly { itemId: number | null }[],
  raidItemIds: ReadonlySet<number>
): IBisSummary {
  const ids = list.flatMap((entry) =>
    entry.itemId === null ? [] : [entry.itemId]
  );

  return {
    total: list.length,
    inRaid: new Set(ids.filter((id) => raidItemIds.has(id))).size,
  };
}
