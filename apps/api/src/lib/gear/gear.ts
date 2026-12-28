import {
  BELOW_UNCOMMON_SCALE,
  EARLY_EPIC_BELOW,
  EARLY_EPIC_TABLE,
  GEAR_SCORE_SCALE,
  HIGH_TABLE,
  HUNTER_CLASS,
  HUNTER_MELEE_FACTOR,
  HUNTER_RANGED_FACTOR,
  LEGENDARY_SCALE,
  LOW_TABLE,
  LOW_TABLE_BELOW,
  LOW_TABLE_UP_TO,
  RANGED_SLOT,
  RARITY,
  RARITY_OF,
  SLOT_MODIFIER,
  TWO_HAND_LABEL,
  TWO_HAND_MODIFIER,
  WEAPON_SLOTS,
} from "./gear.constants";
import {
  type GearTable,
  type IGearSummary,
  type IWornPiece,
} from "./gear.types";

interface IScoredRarity {
  rarity: number;
  qualityScale: number;
}

type TipLine =
  | { kind: "gold" | "plain" | "green" | "dim"; text: string }
  | { kind: "split"; left: string; right: string };

// The rarity an item is scored as, and what its real rarity multiplies the score by.
function scoredRarityOf(quality: string): IScoredRarity | null {
  const rarity = RARITY_OF[quality.trim().toLowerCase()];

  if (rarity === undefined) {
    return null;
  }

  if (rarity === RARITY.legendary) {
    return { rarity: RARITY.epic, qualityScale: LEGENDARY_SCALE };
  }

  if (rarity <= RARITY.common) {
    return { rarity: RARITY.uncommon, qualityScale: BELOW_UNCOMMON_SCALE };
  }

  return { rarity, qualityScale: 1 };
}

function tableFor(itemLevel: number, rarity: number): GearTable {
  if (rarity === RARITY.epic && itemLevel < EARLY_EPIC_BELOW) {
    return EARLY_EPIC_TABLE;
  }

  const lowBelow = LOW_TABLE_BELOW[rarity];
  const isLow =
    (lowBelow !== undefined && itemLevel < lowBelow) ||
    itemLevel <= LOW_TABLE_UP_TO;

  return isLow ? LOW_TABLE : HIGH_TABLE;
}

function slotModifierOf(piece: IWornPiece): number {
  return piece.twoHand && WEAPON_SLOTS.includes(piece.slot)
    ? TWO_HAND_MODIFIER
    : (SLOT_MODIFIER[piece.slot] ?? 0);
}

/** The score of one worn item. An item whose level or quality is not known, or of an unknown slot, scores 0. */
export function itemGearScore(piece: IWornPiece): number {
  if (piece.itemLevel === null || piece.quality === null) {
    return 0;
  }

  const scored = scoredRarityOf(piece.quality);

  if (scored === null) {
    return 0;
  }

  const coefficients = tableFor(piece.itemLevel, scored.rarity)[scored.rarity];

  if (coefficients === undefined) {
    return 0;
  }

  const score = Math.floor(
    ((piece.itemLevel - coefficients.offset) / coefficients.divisor) *
      slotModifierOf(piece) *
      GEAR_SCORE_SCALE *
      scored.qualityScale
  );

  return Math.max(0, score);
}

function classFactorOf(slot: string, isHunter: boolean): number {
  if (!isHunter) {
    return 1;
  }

  if (slot === RANGED_SLOT) {
    return HUNTER_RANGED_FACTOR;
  }

  return WEAPON_SLOTS.includes(slot) ? HUNTER_MELEE_FACTOR : 1;
}

/*
 * The character's gear score: the sum of its worn items, rounded down. The addons also halve a weapon when two
 * two-handers are held at once (Titan Grip); that is a later expansion's talent and is left out here.
 */
export function gearScoreOf(
  pieces: readonly IWornPiece[],
  characterClass: string
): number {
  const isHunter = characterClass.trim().toLowerCase() === HUNTER_CLASS;
  const total = pieces.reduce(
    (sum, piece) =>
      sum + itemGearScore(piece) * classFactorOf(piece.slot, isHunter),
    0
  );

  return Math.floor(total);
}

function isScored(piece: IWornPiece): boolean {
  return (
    piece.itemLevel !== null &&
    piece.quality !== null &&
    scoredRarityOf(piece.quality) !== null
  );
}

/*
 * The score, the average item level and how many worn items had to be guessed. An item whose level is not known
 * does not hold the score back and does not count as nothing either: it is counted as the average of the items
 * that are known, for the weight of its slot. With no known item there is no score. The average item level is over
 * the known items only; a shirt or a tabard is in no gear slot and is never counted.
 */
export function gearSummaryOf(
  pieces: readonly IWornPiece[],
  characterClass: string
): IGearSummary {
  const isHunter = characterClass.trim().toLowerCase() === HUNTER_CLASS;
  const worn = pieces.filter((piece) => slotModifierOf(piece) > 0);
  const known = worn.filter(isScored);
  const unknown = worn.length - known.length;
  const weightOf = (list: readonly IWornPiece[]) =>
    list.reduce(
      (sum, piece) =>
        sum + slotModifierOf(piece) * classFactorOf(piece.slot, isHunter),
      0
    );
  const knownWeight = weightOf(known);

  if (known.length === 0 || knownWeight === 0) {
    return { score: null, itemLevel: null, unknown };
  }

  const knownScore = known.reduce(
    (sum, piece) =>
      sum + itemGearScore(piece) * classFactorOf(piece.slot, isHunter),
    0
  );
  const guessed =
    (knownScore / knownWeight) *
    weightOf(worn.filter((piece) => !isScored(piece)));
  const levels = known.reduce((sum, piece) => sum + (piece.itemLevel ?? 0), 0);

  return {
    score: Math.floor(knownScore + guessed),
    itemLevel: Math.round((levels / known.length) * 10) / 10,
    unknown,
  };
}

/** Whether a worn item's tooltip names it a two-handed weapon. A tooltip that was never read says no. */
export function isTwoHand(tooltip: readonly TipLine[] | null): boolean {
  return (tooltip ?? []).some(
    (line) =>
      (line.kind === "split" ? line.left : line.text).trim().toLowerCase() ===
      TWO_HAND_LABEL
  );
}
