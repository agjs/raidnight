import { type Role } from "../roles/roles.types";

// Which roles each class can play, and the spec used for each role. From prototype/app.js.
export const CLASSES = [
  "Warrior",
  "Druid",
  "Priest",
  "Shaman",
  "Paladin",
  "Mage",
  "Rogue",
  "Hunter",
  "Warlock",
] as const;

export const LETTER_ROLE: Record<string, Role> = {
  T: "tank",
  H: "healer",
  M: "melee",
  R: "ranged",
};

export const CLASS_ROLE_LETTERS: Record<string, string> = {
  Warrior: "TM",
  Druid: "THMR",
  Priest: "HR",
  Shaman: "HMR",
  Paladin: "THM",
  Mage: "R",
  Rogue: "M",
  Hunter: "R",
  Warlock: "R",
};

export const SPEC_BY_LETTER: Record<string, Record<string, string>> = {
  Warrior: { T: "protection", M: "fury" },
  Druid: { T: "bear", H: "restoration", M: "feral", R: "balance" },
  Paladin: { T: "protection", H: "holy", M: "retribution" },
  Priest: { H: "holy", R: "shadow" },
  Shaman: { H: "restoration", M: "enhancement", R: "elemental" },
  Mage: { R: "fire" },
  Rogue: { M: "combat" },
  Hunter: { R: "marksmanship" },
  Warlock: { R: "destruction" },
};
