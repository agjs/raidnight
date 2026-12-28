/** One worn item, with the facts the gear score needs. */
export interface IWornPiece {
  slot: string; // Blizzard slot type, lower case: head, finger_1, main_hand ...
  itemLevel: number | null;
  quality: string | null; // the name the game shows: "Epic", "Rare" ...
  twoHand: boolean;
}

/** A character's gear in three numbers. */
export interface IGearSummary {
  // the gear score; null when no worn item could be scored
  score: number | null;
  // the average item level of the worn items whose level is known, to one decimal
  itemLevel: number | null;
  // worn items whose level is not known: each is counted as the average of the others
  unknown: number;
}

/** The two numbers of the formula for one rarity: score = (item level - offset) / divisor. */
export interface IGearCoefficients {
  offset: number;
  divisor: number;
}

export type GearTable = Partial<Record<number, IGearCoefficients>>;
