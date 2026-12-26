import type { ICraftTip } from "@/components/core/CraftName/CraftName.types";

import type { TCraftRecipeSource } from "@/features/lead/components/CraftRecipe/CraftRecipe.types";

const USE_PREFIX = /^Use:\s*/i;
const FULL_STOP = /\.$/;
const SENTENCE_END = /\.\s/;
const WELL_FED = /well fed and gain (.+?)\.?$/i;

/** What an item does, in a few words: the first sentence, or for food the buff it leaves. */
export function briefOf(use: string | null): string {
  if (use === null || use === "") {
    return "";
  }

  const fed = WELL_FED.exec(use);

  if (fed?.[1] !== undefined) {
    return `Well fed: ${fed[1]}`;
  }

  const [first = use] = use.split(SENTENCE_END);

  return first.replace(USE_PREFIX, "").replace(FULL_STOP, "");
}

/** The tooltip data a recipe name needs. Enchanting makes enchants, which are used up by being on gear. */
export function tipOf(recipe: TCraftRecipeSource, craft: string): ICraftTip {
  return { ...recipe, craft, enchant: craft === "Enchanting" };
}

/** One line under a recipe's name: what it is and does, or what it is made from when that is all we know. */
export function summaryOf(recipe: TCraftRecipeSource): string {
  const [onlyLine] = recipe.lines;

  if (recipe.lines.length === 1 && onlyLine?.startsWith("Use: ") === true) {
    return briefOf(onlyLine);
  }

  if (recipe.lines.length > 0) {
    return recipe.lines
      .filter((line) => !line.startsWith("Requires"))
      .join(" · ")
      .replace(/^Use: /, "");
  }

  if (recipe.use !== null && recipe.use !== "") {
    return briefOf(recipe.use);
  }

  if (recipe.needs.length > 0) {
    return `Made from ${recipe.needs.map((need) => `${String(need.count)} ${need.name}`).join(", ")}`;
  }

  return recipe.type ?? "";
}
