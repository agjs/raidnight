import { type GearTable } from "./gear.types";

/*
 * Gear score of a character: the GearScoreLite formula the game's gear score addons use. Each worn item scores by
 * its item level, its rarity and its slot; the character's score is the sum, so two characters of any class or
 * spec compare on one scale.
 */
export const GEAR_SCORE_SCALE = 1.8618;

// The rarity number the formula works with, by the quality name the game shows.
export const RARITY_OF: Partial<Record<string, number>> = {
  poor: 0,
  common: 1,
  uncommon: 2,
  rare: 3,
  epic: 4,
  legendary: 5,
};

export const RARITY = {
  common: 1,
  uncommon: 2,
  rare: 3,
  epic: 4,
  legendary: 5,
} as const;

// A legendary scores as an epic and a bit more; a grey or white item as an uncommon one and almost nothing.
export const LEGENDARY_SCALE = 1.3;

export const BELOW_UNCOMMON_SCALE = 0.005;

// High item levels.
export const HIGH_TABLE: GearTable = {
  4: { offset: 91.45, divisor: 0.65 },
  3: { offset: 81.375, divisor: 0.8125 },
  2: { offset: 73, divisor: 1 },
};

// Low and middle item levels.
export const LOW_TABLE: GearTable = {
  4: { offset: 26, divisor: 1.2 },
  3: { offset: 0.75, divisor: 1.8 },
  2: { offset: 8, divisor: 2 },
};

// Epics below item level 100.
export const EARLY_EPIC_TABLE: GearTable = {
  4: { offset: 0.25, divisor: 1.6275 },
};

// Below these item levels an item of the rarity uses the low table (an epic below EARLY_EPIC_BELOW its own).
export const EARLY_EPIC_BELOW = 100;

export const LOW_TABLE_BELOW: Partial<Record<number, number>> = {
  4: 168,
  3: 148,
  2: 138,
};

export const LOW_TABLE_UP_TO = 120;

// How much a slot counts. A slot not listed here (a shirt, a tabard) counts for nothing.
export const SLOT_MODIFIER: Partial<Record<string, number>> = {
  head: 1,
  chest: 1,
  legs: 1,
  main_hand: 1,
  off_hand: 1,
  shoulder: 0.75,
  waist: 0.75,
  feet: 0.75,
  hands: 0.75,
  neck: 0.5625,
  wrist: 0.5625,
  finger_1: 0.5625,
  finger_2: 0.5625,
  trinket_1: 0.5625,
  trinket_2: 0.5625,
  back: 0.5625,
  ranged: 0.3164,
};

export const TWO_HAND_MODIFIER = 2;

export const WEAPON_SLOTS: readonly string[] = ["main_hand", "off_hand"];

export const RANGED_SLOT = "ranged";

// A hunter's ranged weapon is the main weapon, and the melee weapons count as little as a ranged one does for others.
export const HUNTER_CLASS = "hunter";

export const HUNTER_MELEE_FACTOR = 0.3164;

export const HUNTER_RANGED_FACTOR = 5.3224;

// The words the game puts on a two-handed weapon's tooltip, where the slot is named.
export const TWO_HAND_LABEL = "two-hand";
