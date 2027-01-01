/**
 * Small checks and wording shared by the loot tooltip, the item card and the stat lines.
 */
import type { IItem } from "@/lib/loot/loot.types";

const EFFECT_KEY = /^(equip|use|onhit)_/;

/** The first letter upper-cased: "chest" becomes "Chest". */
export function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Whether a stat or text field holds anything. Missing, empty and zero all count as nothing, so a
 * zero stat is left off the screens.
 */
export function hasValue(
  value: number | string | null | undefined
): value is number | string {
  return value !== undefined && value !== null && value !== 0 && value !== "";
}

/** Whether a list is set at all. An empty list is still set. */
export function isListed<T>(
  list: readonly T[] | null | undefined
): list is readonly T[] {
  return list !== undefined && list !== null;
}

/**
 * Where an item comes from, in one line: its boss, the trash or any boss, or for an item the loot table lacks,
 * that a raid saw it drop.
 */
export function dropLine(
  item: Pick<IItem, "fromGroup" | "seen">,
  bossName: string
): string {
  if (item.seen === true) {
    return `Seen in a raid, from ${bossName}`;
  }

  return item.fromGroup === true
    ? `Drops from ${bossName.charAt(0).toLowerCase()}${bossName.slice(1)}`
    : `Drops from ${bossName}`;
}

/** The kind of an item we know nothing more about: the word says nothing, so the screens leave it out. */
const UNNAMED_KIND = "other";

/**
 * What an item is, in up to two words: where it is worn and of what ("chest", "plate"), or for what is not gear
 * its kind and a detail ("bag", "18 slot"). An item of no named kind gives its detail alone, or nothing.
 */
export function whatWords(item: Pick<IItem, "slot" | "type">): string[] {
  const slot = item.slot === UNNAMED_KIND ? "" : item.slot;

  return [slot, item.type ?? ""].filter(isNonEmpty);
}

export function isNonEmpty(part: string): boolean {
  return part !== "";
}

/** Damage can be known even when the weapon's speed is not. */
export function weaponSpeed(stats: IItem["stats"]): string {
  const speed = Number(stats.weapon_speed);

  return Number.isFinite(speed) && speed > 0 ? `Speed ${speed.toFixed(2)}` : "";
}

/**
 * The effect lines of an item, in the order its stats list them: "Equip: ...", "Use: ..." and
 * "Chance on hit: ...".
 */
export function effectLines(stats: IItem["stats"]): string[] {
  return Object.keys(stats)
    .filter((key) => typeof stats[key] === "string" && EFFECT_KEY.test(key))
    .map((key) => `${effectPrefix(key)}${String(stats[key])}`);
}

function effectPrefix(key: string): string {
  if (key.startsWith("equip")) {
    return "Equip: ";
  }

  if (key.startsWith("use")) {
    return "Use: ";
  }

  return "Chance on hit: ";
}
