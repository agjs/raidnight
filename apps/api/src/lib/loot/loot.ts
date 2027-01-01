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
  hasEffect: boolean;
}

interface ISlotDecision {
  best: boolean;
  tag: string;
  upgrade?: ILootRow["upgrade"];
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

// A written effect such as a proc is worth more than the numbers alone can tell us.
function hasEffect(stats: ILootItem["stats"]): boolean {
  return Object.entries(stats).some(
    ([stat, value]) => typeof value === "string" && stat !== "weapon_damage"
  );
}

interface IWornScore {
  score: number;
  // A hand swap can affect both hands. Keep the score for filtering, but never quote a gain for it.
  over: string | null;
}

/** Rings beat the weaker of two known rings. A two-hander must beat both hands together. */
export function wornInSlot(
  slot: string,
  worn: readonly IWorn[],
  weights: Record<string, number>
): IWornScore | null {
  const places = WORN_SLOTS[slot] ?? [];
  const pieces = places.flatMap((place) => {
    const piece = worn.find((entry) => entry.slot === place);

    if (!piece?.stats) {
      return [];
    }

    const score = statScore({ slot, stats: piece.stats }, weights);

    return score > 0 ? [{ score, piece }] : [];
  });
  const weaker = pieces.toSorted(
    (first, second) => first.score - second.score
  )[0];

  if (
    slot === "two-hand" &&
    pieces.some(({ piece }) => piece.slot === "main_hand")
  ) {
    return {
      score: pieces.reduce((sum, entry) => sum + entry.score, 0),
      over: null,
    };
  }

  if (!weaker || pieces.length !== places.length) {
    return null;
  }

  const comparable =
    (categoryOf(slot) !== "weapon" || slot === "ranged" || slot === "thrown") &&
    !pieces.some(({ piece }) => piece.stats !== null && hasEffect(piece.stats));

  return { score: weaker.score, over: comparable ? weaker.piece.name : null };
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
    upgrade: null,
    hasEffect: hasEffect(item.stats),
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
  upgrade: ILootRow["upgrade"]
): string {
  const label = rank === 0 ? "Best" : "2nd best";

  return upgrade === null ? `${label} ${slot}` : `${label} upgrade: ${slot}`;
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

  const worn = wornInSlot(slot, character.worn, character.weights);
  const candidates = candidatesOf(rows, worn?.score ?? null);
  const top = candidates[0]?.score ?? 0;

  return candidates.flatMap((row, rank): [IDraftRow, ISlotDecision][] => {
    const isTop =
      top > 0 &&
      rank < TOP_SUGGESTIONS &&
      row.score >= top * UPGRADE_SHARE_OF_TOP;

    if (!row.bestInSlot && !isTop) {
      return [];
    }

    const upgrade =
      worn && worn.over !== null && !row.hasEffect
        ? {
            percent: ((row.score - worn.score) / worn.score) * 100,
            over: worn.over,
          }
        : null;
    const tag = row.tag ?? upgradeTitle(rank, slot, upgrade);

    return [[row, { best: true, tag, upgrade }]];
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
    const { slot: _slot, hasEffect: _hasEffect, ...row } = draft;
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
