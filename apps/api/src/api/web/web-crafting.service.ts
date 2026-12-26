import { and, asc, inArray, ilike } from "drizzle-orm";
import { recipesOf } from "./web-recipes.service";
import { SEARCH_RESULT_LIMIT } from "./web.constants";
import { type IRecipeHolding } from "./web-crafting.utils";
import { characterRows, type ICharacterRow } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { SUPPLIES } from "../../lib/raid-crafts/raid-crafts.constants";
import { supplyOf } from "../../lib/raid-crafts/raid-crafts";
import { type Member } from "../../middleware/viewer.types";

// The recipes the community's characters make, for one kind of raid supply.
function recipesForSupply(
  characterId: string,
  supplyKey: string,
  recipes: IRecipeHolding[]
): string[] {
  return recipes
    .filter(
      (recipe) =>
        recipe.characterId === characterId &&
        supplyOf(recipe.profession, recipe.name) === supplyKey
    )
    .map((recipe) => recipe.name)
    .sort();
}

function supplyView(
  supply: (typeof SUPPLIES)[number],
  characters: ICharacterRow[],
  recipes: IRecipeHolding[]
) {
  return {
    key: supply.key,
    label: supply.label,
    hint: supply.hint,
    profession: supply.profession,
    makers: characters
      .map((character) => ({
        characterId: character.id,
        name: character.firstName,
        surname: character.surname,
        cls: character.cls,
        recipes: recipesForSupply(character.id, supply.key, recipes),
      }))
      .filter((maker) => maker.recipes.length > 0),
  };
}

/*
 * What the community can make for a raid: each kind of raid supply with the players who craft it and the
 * recipes each knows. Kinds nobody covers are sent too, with no makers, so the page can say what is missing.
 */
export async function supplyBoardOf(viewer: Member) {
  const characters = await characterRows(viewer.communityId);
  const recipes = await recipesOf(characters);

  return {
    players: characters.length,
    // players whose recipes the game has told us; the others might craft too, we do not know
    known: new Set(recipes.map((recipe) => recipe.characterId)).size,
    supplies: SUPPLIES.map((supply) => supplyView(supply, characters, recipes)),
  };
}

/** Escapes the LIKE wildcards a player may type, so the search matches the words literally. */
function searchPattern(words: string): string {
  return `%${words.replace(/[%_\\]/g, "")}%`;
}

// Recipes by name, each with the players who make it, in name order.
function groupByRecipe(rows: IRecipeHolding[], characters: ICharacterRow[]) {
  const byName = new Map<
    string,
    {
      recipe: string;
      profession: string;
      makers: { characterId: string; name: string; cls: string }[];
    }
  >();

  for (const row of rows) {
    const character = characters.find((item) => item.id === row.characterId);

    if (!character) {
      continue;
    }

    const entry = byName.get(row.name) ?? {
      recipe: row.name,
      profession: row.profession,
      makers: [],
    };

    entry.makers.push({
      characterId: character.id,
      name: character.firstName,
      cls: character.cls,
    });
    byName.set(row.name, entry);
  }

  return [...byName.values()]
    .sort((left, right) => left.recipe.localeCompare(right.recipe))
    .slice(0, SEARCH_RESULT_LIMIT);
}

// Who in the community can craft something: recipes whose name contains the words, each with its makers.
export async function craftsSearchOf(viewer: Member, query: string) {
  const words = query.trim().toLowerCase();

  if (words.length < 2) {
    return [];
  }

  const characters = await characterRows(viewer.communityId);

  if (characters.length === 0) {
    return [];
  }

  const rows = await db()
    .select({
      characterId: schema.characterRecipes.characterId,
      profession: schema.characterRecipes.profession,
      name: schema.characterRecipes.name,
    })
    .from(schema.characterRecipes)
    .where(
      and(
        inArray(
          schema.characterRecipes.characterId,
          characters.map((character) => character.id)
        ),
        ilike(schema.characterRecipes.name, searchPattern(words))
      )
    )
    .orderBy(asc(schema.characterRecipes.name));

  return groupByRecipe(rows, characters);
}
