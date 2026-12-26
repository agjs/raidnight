import { requireAt } from "../../../lib/collections/require";
import { type ITransaction } from "../connection";
import * as schema from "../schema";
import {
  COOKING_RECIPES,
  KNOWN_RECIPES,
  PROFESSIONS,
} from "./dev-seed.sample-data";

interface ISampleRecipe {
  profession: string;
  name: string;
}

/**
 * Sample recipes per profession. Some known recipes are left out per player, so the Crafting page shows
 * both makers and gaps.
 */
function knownRecipesOf(profession: string, index: number): ISampleRecipe[] {
  return (KNOWN_RECIPES[profession] ?? [])
    .filter((_name, position) => (position + index) % 3 !== 0)
    .map((name) => ({ profession, name }));
}

function cookingRecipesFor(index: number): ISampleRecipe[] {
  if (index % 4 !== 0) {
    return [];
  }

  return COOKING_RECIPES.slice(0, 1 + (index % 3)).map((name) => ({
    profession: "Cooking",
    name,
  }));
}

function recipesFor(pair: string[], index: number): ISampleRecipe[] {
  return [
    ...pair.flatMap((profession) => knownRecipesOf(profession, index)),
    ...cookingRecipesFor(index),
  ];
}

/** Most sample characters have two professions; a seventh of them have none (see the caller). */
function professionPairFor(index: number): string[] {
  return [
    requireAt(PROFESSIONS, (index * 2) % PROFESSIONS.length, "a profession"),
    requireAt(
      PROFESSIONS,
      (index * 2 + 1) % PROFESSIONS.length,
      "a profession"
    ),
  ];
}

export async function writeSampleProfessions(
  tx: ITransaction,
  characterId: string,
  index: number
): Promise<void> {
  const pair = professionPairFor(index);

  await tx
    .insert(schema.characterProfessions)
    .values(pair.map((name) => ({ characterId, name, source: "player" })));

  const recipes = recipesFor(pair, index);

  if (recipes.length === 0) {
    return;
  }

  await tx.insert(schema.characterRecipes).values(
    recipes.map((recipe, position) => ({
      characterId,
      recipeId: 900_000 + index * 100 + position,
      profession: recipe.profession,
      name: recipe.name,
    }))
  );
}
