import { type Role } from "../../../lib/roles/roles.types";

// Same names and order as prototype/app.js. "Marrow" is shown as Quill (the viewer).
export const NAMES =
  "Brakk Oxhide Mendra Lumen Sprig Vexa Korrin Ashfall Nyx Thistle Dunmar Quill Hollow Wren Garrick Isolde Tamsin Bode Fenwick Maera Orrin Sable Pike Lysa Dorn Ember Calder Rook Yara Tobin Hesper Varro Mirel Kestrel Jorah Edda Cass Bram Odalys Finch Rurik Solenne Gaunt Peregrine Alder".split(
    " "
  );

export const SURNAMES = [
  "Stonehollow",
  "Emberwake",
  "Thornwick",
  "Greymantle",
  "Vellhorn",
  "Duskmere",
  "Brackwater",
  "Ironvale",
];

// The classes the sample people cycle through when they are not in a hand-written raid.
export const POOL = [
  "Warrior",
  "Druid",
  "Paladin",
  "Priest",
  "Shaman",
  "Paladin",
  "Rogue",
  "Warrior",
  "Shaman",
  "Paladin",
  "Mage",
  "Hunter",
  "Warlock",
];

// Roles each class can play (T tank, H healer, M melee, R ranged), from prototype/app.js.
export const CLASS_ROLES: Record<string, string> = {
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

export const LETTER: Record<string, Role> = {
  T: "tank",
  H: "healer",
  M: "melee",
  R: "ranged",
};

export const SPEC: Record<string, Record<string, string>> = {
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

// Barrow Deeps players as in prototype RAIDS[0]: name, class, one letter per boss, pin (protected boss, 1-based).
export const BARROW: [string, string, string, number?][] = [
  ["Brakk", "Warrior", "TTTTMTTMT"],
  ["Oxhide", "Druid", "THTTTTTTT"],
  ["Mendra", "Priest", "HH-HHHHH-"],
  ["Lumen", "Shaman", "H-HH--HHH", 3],
  ["Sprig", "Paladin", "-HH-HH-HH"],
  ["Vexa", "Mage", "RRRRR-RRR"],
  ["Korrin", "Rogue", "MMMMMM-MM"],
  ["Ashfall", "Hunter", "-RRRRRR-R", 4],
  ["Nyx", "Warrior", "M-MMMMMM-"],
  ["Thistle", "Druid", "RRHR-RHRH"],
  ["Dunmar", "Rogue", "MM-MMMM-M"],
  ["Quill", "Warlock", "RRR-RRRRR", 2],
];

export const BARROW_BENCH: [string, string][] = [["Hollow", "Rogue"]];

// The first ten of the Barrow Deeps players: the roster of the past Barrow Deeps raids.
export const BARROW10 = [
  "Brakk",
  "Oxhide",
  "Mendra",
  "Lumen",
  "Sprig",
  "Vexa",
  "Korrin",
  "Ashfall",
  "Nyx",
  "Quill",
];

export const PROFESSIONS = [
  "Alchemy",
  "Herbalism",
  "Enchanting",
  "Tailoring",
  "Blacksmithing",
  "Mining",
  "Engineering",
  "Jewelcrafting",
  "Leatherworking",
  "Skinning",
];

/*
 * Sample recipes, as if these players had verified with Battle.net: not every crafter knows everything,
 * so the Crafting page shows both makers and gaps.
 */
export const KNOWN_RECIPES: Partial<Record<string, string[]>> = {
  Alchemy: [
    "Flask of Supreme Power",
    "Flask of the Titans",
    "Elixir of the Mongoose",
    "Greater Arcane Elixir",
    "Major Mana Potion",
    "Greater Stoneshield Potion",
    "Elixir of Greater Fortitude",
  ],
  Enchanting: [
    "Wizard Oil",
    "Lesser Mana Oil",
    "Enchant Bracer - Greater Spellpower",
    "Enchant Boots - Speed",
    "Enchant Necklace - Spell Power",
    "Enchant Chest - Greater Stats",
    "Enchant Cloak - Agility",
  ],
  Blacksmithing: ["Dense Sharpening Stone", "Dense Weightstone"],
};

export const COOKING_RECIPES = [
  "Lobster Stew",
  "Baked Salmon",
  "Nightfin Soup",
];
