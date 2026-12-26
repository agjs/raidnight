/*
 * Loot suggestions: score each item by the character's spec weights, then pick the best one or two
 * per slot. Tier tokens are always suggested. Pure. Ported from prototype/screens/loot.js.
 */
export const LOOT_CATEGORIES = [
  {
    key: "armor",
    label: "Armor",
    slots: [
      "head",
      "shoulder",
      "chest",
      "back",
      "wrist",
      "hands",
      "waist",
      "legs",
      "feet",
    ],
  },
  {
    key: "weapon",
    label: "Weapons",
    slots: [
      "main hand",
      "one-hand",
      "two-hand",
      "off hand",
      "held in off-hand",
      "ranged",
      "thrown",
      "relic",
    ],
  },
  { key: "jewel", label: "Rings and necks", slots: ["finger", "neck"] },
  { key: "trinket", label: "Trinkets", slots: ["trinket"] },
  { key: "token", label: "Tier tokens", slots: ["token"] },
] as const;

// Our stat names to the names used in the stat weights.
export const STAT_TO_WEIGHT: Partial<Record<string, string>> = {
  stamina: "Stamina",
  strength: "Strength",
  agility: "Agility",
  intellect: "Intellect",
  spirit: "Spirit",
  hit: "HitRating",
  crit: "CritRating",
  haste: "HasteRating",
  defense: "DefenseRating",
  dodge: "DodgeRating",
  parry: "ParryRating",
  block_rating: "BlockRating",
  block_value: "BlockValue",
  expertise: "ExpertiseRating",
  attack_power: "Ap",
  ranged_attack_power: "Rap",
  spell_damage: "SpellDamage",
  spell_healing: "Healing",
  spell_penetration: "SpellPenetration",
  mp5: "Mp5",
  hp5: "Hp5",
  armor: "Armor",
  shadow_damage: "ShadowSpellDamage",
  fire_damage: "FireSpellDamage",
  frost_damage: "FrostSpellDamage",
  arcane_damage: "ArcaneSpellDamage",
  nature_damage: "NatureSpellDamage",
  holy_damage: "HolySpellDamage",
  all_resistances: "AllResist",
  fire_resistance: "FireResist",
  frost_resistance: "FrostResist",
  nature_resistance: "NatureResist",
  shadow_resistance: "ShadowResist",
  arcane_resistance: "ArcaneResist",
};

/*
 * The game's slots that hold each of our item slots. Trinkets are left out on purpose: most of what a trinket
 * does is an effect, not a number, so a score says little about which of two is better.
 */
export const WORN_SLOTS: Partial<Record<string, string[]>> = {
  head: ["head"],
  neck: ["neck"],
  shoulder: ["shoulder"],
  back: ["back"],
  chest: ["chest"],
  wrist: ["wrist"],
  hands: ["hands"],
  waist: ["waist"],
  legs: ["legs"],
  feet: ["feet"],
  finger: ["finger_1", "finger_2"],
  "main hand": ["main_hand"],
  "one-hand": ["main_hand"],
  "two-hand": ["main_hand", "off_hand"],
  "off hand": ["off_hand"],
  "held in off-hand": ["off_hand"],
  ranged: ["ranged"],
  thrown: ["ranged"],
  relic: ["ranged"],
};
