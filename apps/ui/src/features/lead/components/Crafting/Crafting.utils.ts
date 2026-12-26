import type { ClassName } from "@/lib/game/Game.types";
import { CLASSES } from "@/lib/game/classes";

import type { ICraftGuide } from "@/features/lead/Lead.types";
import { COPY } from "@/features/lead/components/Crafting/Crafting.constants";

type GuideOf = ICraftGuide;

/** "rogue/subtlety" to its class word and its spec word. */
export function splitKey(key: string): { cls: string; name: string } {
  const [cls = "", name = ""] = key.split("/");

  return { cls, name };
}

/** Turns a spec's word into a title: "fire_mage" becomes "Fire Mage". */
export function titleOf(text: string): string {
  return text
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function countOf(count: number, word: string): string {
  return `${String(count)} ${word}${count === 1 ? "" : "s"}`;
}

export function countsDetail(recipes: number, players: number): string {
  return `${countOf(recipes, COPY.recipeWord)} · ${countOf(players, COPY.playerWord)}`;
}

export function classOfKey(cls: string): ClassName | undefined {
  const spaced = cls.replace(/_/g, " ");

  return CLASSES.find((known) => known.toLowerCase() === spaced);
}

export function madeProfessions(guide: GuideOf): GuideOf["professions"] {
  return guide.professions.filter(
    (profession) => profession.recipes.length > 0
  );
}

/** The player's own lists: their spec, and their second spec when they have one; never empty. */
export function mineKeysOf(guide: GuideOf): string[] {
  const keys = [...new Set([guide.yours, guide.second])].filter(
    (key): key is string => typeof key === "string" && key.length > 0
  );

  if (keys.length === 0) {
    return [guide.spec];
  }

  return keys;
}
