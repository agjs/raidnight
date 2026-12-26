import { SUPPLIES, RULES } from "./raid-crafts.constants";
import { type SupplyKey, type ISupplyView } from "./raid-crafts.types";

/** The kind of raid supply a recipe is, or null when a raid has no use for it. */
export function supplyOf(
  profession: string,
  recipeName: string
): SupplyKey | null {
  const rule = RULES.find(
    (candidate) =>
      (candidate.profession === null || candidate.profession === profession) &&
      candidate.name.test(recipeName)
  );

  return rule?.key ?? null;
}

/** A character's recipes as raid supplies, in the fixed order above. Kinds with nothing are left out. */
export function suppliesOf(
  recipes: readonly { profession: string; name: string }[]
): ISupplyView[] {
  const namesByKey = recipeNamesByKey(recipes);

  return SUPPLIES.filter((supply) => namesByKey.has(supply.key)).map(
    (supply) => ({
      ...supply,
      recipes: [...(namesByKey.get(supply.key) ?? [])].sort((first, second) =>
        first.localeCompare(second)
      ),
    })
  );
}

function recipeNamesByKey(
  recipes: readonly { profession: string; name: string }[]
): Map<SupplyKey, string[]> {
  const namesByKey = new Map<SupplyKey, string[]>();

  for (const recipe of recipes) {
    const key = supplyOf(recipe.profession, recipe.name);

    if (key !== null) {
      namesByKey.set(key, [...(namesByKey.get(key) ?? []), recipe.name]);
    }
  }

  return namesByKey;
}
