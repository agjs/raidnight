import { type Role } from "../roles/roles.types";

export const SIZE = 5;

export const ORDER: Record<Role, number> = {
  tank: 0,
  melee: 1,
  ranged: 2,
  healer: 3,
};

// A talent in row N of a tree needs this many points in the rows above it, per row.
export const POINTS_PER_ROW = 5;

/*
 * The slots a player fills with one effect at a time: a shaman has one totem of each element, a paladin one aura,
 * a druid one form, a hunter one aspect and one pet, a warlock one demon.
 */
export const SLOT = {
  air: "shaman-air-totem",
  earth: "shaman-earth-totem",
  fire: "shaman-fire-totem",
  water: "shaman-water-totem",
  aura: "paladin-aura",
  form: "druid-form",
  aspect: "hunter-aspect",
  pet: "hunter-pet",
  demon: "warlock-demon",
} as const;

// "no shaman free for an Air totem": how a slot is named when every one of them is in use.
export const SLOT_PHRASE: Record<string, string> = {
  [SLOT.air]: "an Air totem",
  [SLOT.earth]: "an Earth totem",
  [SLOT.fire]: "a Fire totem",
  [SLOT.water]: "a Water totem",
  [SLOT.aura]: "another aura",
  [SLOT.form]: "another form",
  [SLOT.aspect]: "another aspect",
  [SLOT.pet]: "another pet",
  [SLOT.demon]: "another demon",
};

// The talent tree each spec name of the app belongs to, as the game names the tree.
export const TREE_OF_SPEC: Record<string, Record<string, string>> = {
  Warrior: { arms: "Arms", fury: "Fury", protection: "Protection" },
  Druid: {
    balance: "Balance",
    bear: "Feral Combat",
    feral: "Feral Combat",
    restoration: "Restoration",
  },
  Paladin: {
    holy: "Holy",
    protection: "Protection",
    retribution: "Retribution",
  },
  Priest: { discipline: "Discipline", holy: "Holy", shadow: "Shadow" },
  Shaman: {
    elemental: "Elemental",
    enhancement: "Enhancement",
    restoration: "Restoration",
  },
  Mage: { arcane: "Arcane", fire: "Fire", frost: "Frost" },
  Rogue: {
    assassination: "Assassination",
    combat: "Combat",
    subtlety: "Subtlety",
  },
  Hunter: {
    beast_mastery: "Beast Mastery",
    marksmanship: "Marksmanship",
    survival: "Survival",
  },
  Warlock: {
    affliction: "Affliction",
    demonology: "Demonology",
    destruction: "Destruction",
  },
};

// Classes whose players spend mana whatever role they play. Druids do only as healers and casters.
export const MANA_CLASSES: readonly string[] = [
  "Hunter",
  "Mage",
  "Paladin",
  "Priest",
  "Shaman",
  "Warlock",
];

/*
 * Healers whose mana comes back with Spirit while they cast: priests (Meditation) and druids (Reflection). They are
 * the ones a Shadow priest's Dark Inspiration is for. Shamans who heal gain about half as much, paladins little.
 */
export const SPIRIT_HEALER_CLASSES: readonly string[] = ["Priest", "Druid"];
