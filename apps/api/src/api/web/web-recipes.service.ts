import { and, eq, inArray, ne } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { type IRecipeHolding } from "./web-crafting.utils";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { type ICharacterRow } from "../raids";

/** Credit shared recipes to the character the member plays here so counts and profile links stay local. */
export async function guideRecipesOf(
  characters: ICharacterRow[]
): Promise<IRecipeHolding[]> {
  const recipes = await recipesOf(characters);

  if (characters.length === 0) {
    return recipes;
  }

  const main = alias(schema.characters, "playing");
  const alt = schema.characters;
  const shared = await db()
    .select({
      characterId: main.id,
      altName: alt.firstName,
      profession: schema.characterRecipes.profession,
      name: schema.characterRecipes.name,
    })
    .from(main)
    .innerJoin(schema.users, eq(schema.users.id, main.userId))
    .innerJoin(alt, eq(alt.userId, main.userId))
    .innerJoin(
      schema.characterRecipes,
      eq(schema.characterRecipes.characterId, alt.id)
    )
    .where(
      and(
        inArray(
          main.id,
          characters.map((character) => character.id)
        ),
        eq(schema.users.shareAltCrafts, true),
        ne(alt.id, main.id),
        // a character in another region cannot make anything for this one's community
        eq(alt.region, main.region)
      )
    )
    .orderBy(alt.firstName, alt.id);

  return [...recipes, ...shared];
}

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
