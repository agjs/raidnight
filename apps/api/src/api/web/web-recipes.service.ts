import { inArray } from "drizzle-orm";
import { type IRecipeHolding } from "./web-crafting.utils";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { type ICharacterRow } from "../raids";

/** Every recipe the given characters know. Nobody listed means nothing to read. */
export async function recipesOf(
  characters: ICharacterRow[]
): Promise<IRecipeHolding[]> {
  if (characters.length === 0) {
    return [];
  }

  return db()
    .select({
      characterId: schema.characterRecipes.characterId,
      profession: schema.characterRecipes.profession,
      name: schema.characterRecipes.name,
    })
    .from(schema.characterRecipes)
    .where(
      inArray(
        schema.characterRecipes.characterId,
        characters.map((character) => character.id)
      )
    );
}
