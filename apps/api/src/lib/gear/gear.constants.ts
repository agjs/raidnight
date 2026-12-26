/*
 * Gear score from a character's equipped items. Pure. Each item is worth the weighted sum of its stats for the
 * character's spec (the stat weights come from data/seed/stat-weights.json, Pawn's keys). Our item stats use
 * their own names; PAWN_KEY maps them. A stat with no mapping is left out and reported, never guessed.
 */
export const PAWN_KEY: Partial<Record<string, string>> = {
  strength: "Strength",
  agility: "Agility",
  stamina: "Stamina",
  intellect: "Intellect",
  spirit: "Spirit",
  armor: "Armor",
  defense: "DefenseRating",
  dodge: "DodgeRating",
  block: "BlockRating",
  block_value: "BlockValue",
  crit: "CritRating",
  hit: "HitRating",
  haste: "HasteRating",
  expertise: "ExpertiseRating",
  parry: "ParryRating",
  attack_power: "Ap",
  feral_attack_power: "FeralAp",
  ranged_attack_power: "Rap",
  armor_penetration: "ArmorPenetration",
  health: "Health",
  mana: "Mana",
  hp5: "Hp5",
  all_resistance: "AllResist",
  spell_power: "SpellDamage",
  spell_damage: "SpellDamage",
  spell_healing: "Healing",
  mp5: "Mp5",
  spell_penetration: "SpellPenetration",
  nature_resistance: "NatureResist",
  frost_resistance: "FrostResist",
  shadow_resistance: "ShadowResist",
  fire_resistance: "FireResist",
  arcane_resistance: "ArcaneResist",
  holy_damage: "HolySpellDamage",
  shadow_damage: "ShadowSpellDamage",
  fire_damage: "FireSpellDamage",
  frost_damage: "FrostSpellDamage",
  nature_damage: "NatureSpellDamage",
  arcane_damage: "ArcaneSpellDamage",
};

export const RANGED_TYPES = /bow|gun|crossbow|wand|thrown/i;

// The words the game uses for a stat in an enchant line ("Stamina +5 and Armor +40"), in our stat names.
export const ENCHANT_STAT: Partial<Record<string, string>> = {
  strength: "strength",
  agility: "agility",
  stamina: "stamina",
  intellect: "intellect",
  spirit: "spirit",
  armor: "armor",
  defense: "defense",
  dodge: "dodge",
  "attack power": "attack_power",
  "spell power": "spell_power",
  "spell damage": "spell_power",
  healing: "spell_healing",
  health: "health",
  hp: "health",
  mana: "mana",
  "all stats": "all_stats",
  "all resistances": "all_resistance",
  "hit rating": "hit",
  hit: "hit",
  "critical strike rating": "crit",
  "haste rating": "haste",
  haste: "haste",
  expertise: "expertise",
};

// "all stats" in an enchant line adds to each of the five primary stats.
export const PRIMARY_STATS = [
  "strength",
  "agility",
  "stamina",
  "intellect",
  "spirit",
] as const;
