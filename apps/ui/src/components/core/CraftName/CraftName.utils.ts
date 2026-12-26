import { CLASSES, classColour } from "@/lib/game/classes";

import {
  CRAFT_COPY,
  EFFECT_LINE_PATTERN,
  RARITY_COLOUR
} from "@/components/core/CraftName/CraftName.constants";
import type { ICraftTip } from "@/components/core/CraftName/CraftName.types";

/** Whether a value was given and is not an empty or zero one, as the tooltip has always treated them. */
export function isPresent(value: string | number | null | undefined): boolean {
  if (value === undefined || value === null) {
    return false;
  }

  return value !== "" && value !== 0;
}

export function rarityColour(
  rarity: string | null | undefined
): string | undefined {
  if (rarity === undefined || rarity === null) {
    return undefined;
  }

  return Object.hasOwn(RARITY_COLOUR, rarity)
    ? RARITY_COLOUR[rarity]
    : undefined;
}

/** A class's colour when the class is one the game knows. */
export function classNameColour(cls: string): string | undefined {
  const known = CLASSES.find((c) => c === cls);

  return known === undefined ? undefined : classColour(known);
}

/** The lines under the name. Gear and enchants come as ready lines; a consumable the recipes do not know says what it does. */
export function craftLines(item: ICraftTip): string[] {
  if (item.lines !== undefined && item.lines.length > 0) {
    return item.lines;
  }

  if (isPresent(item.use)) {
    return [
      item.enchant === true
        ? String(item.use)
        : `${CRAFT_COPY.useLabel}${String(item.use)}`
    ];
  }

  return [];
}

/** The class for a line that describes an effect. */
export function isEffectLine(line: string): boolean {
  return EFFECT_LINE_PATTERN.test(line);
}

/** "Made from", with the number made at once when there is one. */
export function madeFromLabel(makes: number | null | undefined): string {
  const suffix = isPresent(makes) ? `, makes ${String(makes)}` : "";

  return `${CRAFT_COPY.madeFrom}${suffix}`;
}

/** "2 Iron Bar, 1 Coal" for the materials. */
export function materialsLine(
  needs: { name: string; count: number }[]
): string {
  return needs.map((need) => `${String(need.count)} ${need.name}`).join(", ");
}

/** The profession line, or where the item comes from when nobody crafts it. */
export function sourceLine(item: ICraftTip): string {
  if (isPresent(item.craft)) {
    const skill = isPresent(item.skill) ? ` (${String(item.skill)})` : "";

    return `${String(item.craft)}${skill}`;
  }

  return isPresent(item.from) ? String(item.from) : CRAFT_COPY.notCrafted;
}
