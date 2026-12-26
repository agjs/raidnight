import type { IItem, StatWeights } from "@/lib/loot/loot.types";

/** Our stat names -> the Pawn weight names. */
const WEIGHT_NAME: Record<string, string> = {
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
  arcane_resistance: "ArcaneResist"
};

const RANGED_SLOTS = ["ranged", "thrown"];

/** The item's value for a spec: each numeric stat times its weight. */
export function scoreItem(item: IItem, weights: StatWeights): number {
  let total = 0;

  for (const [key, value] of Object.entries(item.stats)) {
    if (typeof value !== "number") {
      continue;
    }

    for (const weightName of weightNamesFor(item, key)) {
      total += value * (weights[weightName] ?? 0);
    }
  }

  return total;
}

/** The weights one stat is scored with. Spell power counts as damage and healing unless the item lists those itself. */
function weightNamesFor(item: IItem, key: string): string[] {
  if (key === "weapon_dps") {
    return [RANGED_SLOTS.includes(item.slot) ? "RangedDps" : "MeleeDps"];
  }

  if (key === "spell_power") {
    return [
      ...("spell_damage" in item.stats ? [] : ["SpellDamage"]),
      ...("spell_healing" in item.stats ? [] : ["Healing"])
    ];
  }

  const weightName = WEIGHT_NAME[key];

  return weightName === undefined ? [] : [weightName];
}
