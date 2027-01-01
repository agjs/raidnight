import { capitalise, hasValue } from "@/lib/loot/loot.text";
import type { IItem } from "@/lib/loot/loot.types";

/** Stats a tooltip or card lays out itself, so the plain stat lines leave them out. */
const NOT_SHOWN = [
  "armor",
  "block",
  "weapon_damage",
  "weapon_speed",
  "weapon_dps"
];

/** The primary stats. The game lists them before the other stats. */
const PRIMARY = ["strength", "agility", "stamina", "intellect", "spirit"];

const STAT_LABEL: Record<string, string> = {
  hit: "Hit",
  crit: "Crit",
  haste: "Haste",
  defense: "Defense",
  dodge: "Dodge",
  parry: "Parry",
  expertise: "Expertise",
  mp5: "Mana per 5 sec",
  hp5: "Health per 5 sec",
  spell_healing: "Healing",
  spell_power: "Spell Power",
  block_rating: "Block",
  all_resistances: "All Resistances"
};

/** The stats the game lists first: primary stats and resistances. */
export function isMainStat(key: string): boolean {
  return PRIMARY.includes(key) || key.includes("resistance");
}

/** The stat keys of an item that hold a number and are shown as lines. */
export function numericStats(item: IItem): string[] {
  return Object.keys(item.stats).filter((key) => isShownStat(item, key));
}

function isShownStat(item: IItem, key: string): boolean {
  if (typeof item.stats[key] !== "number") {
    return false;
  }

  if (NOT_SHOWN.includes(key)) {
    return false;
  }

  // Spell power already stands for damage and healing when the item lists it.
  const coveredBySpellPower =
    hasValue(item.stats.spell_power) &&
    (key === "spell_damage" || key === "spell_healing");

  return !coveredBySpellPower;
}

/** The screen name of a stat: "Mana per 5 sec" for mp5; a stat without one gets its words capitalised. */
export function statLabel(key: string): string {
  const named = STAT_LABEL[key];

  if (named !== undefined) {
    return named;
  }

  return key
    .split("_")
    .map((word) => capitalise(word))
    .join(" ");
}

/** A stat as the game writes it: "+12 Stamina". */
export function statText(stats: IItem["stats"], key: string): string {
  const value = stats[key];
  const sign = typeof value === "number" && value > 0 ? "+" : "";

  return `${sign}${String(value)} ${statLabel(key)}`;
}

/** The numeric stats worth showing as "+N Label" lines in the item list. */
export function statSummary(item: IItem): string {
  return numericStats(item)
    .map((key) => statText(item.stats, key))
    .join(" · ");
}
