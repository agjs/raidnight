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

export function isNonEmpty(part: string): boolean {
  return part !== "";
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
