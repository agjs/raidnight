import type {
  ICraftRecipeProps,
  ICraftRecipeView
} from "@/features/lead/components/CraftRecipe/CraftRecipe.types";
import {
  summaryOf,
  tipOf
} from "@/features/lead/components/CraftRecipe/CraftRecipe.utils";

/** One recipe known here, ready to draw: its tooltip, its one-line summary and who makes it. */
export function useCraftRecipe({
  recipe,
  craft
}: ICraftRecipeProps): ICraftRecipeView {
  return {
    icon: recipe.icon,
    craft,
    tip: tipOf(recipe, craft),
    summary: summaryOf(recipe),
    makers: recipe.makers
  };
}
