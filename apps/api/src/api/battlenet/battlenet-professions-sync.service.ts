import { eq } from "drizzle-orm";
import { RECIPE_BATCH } from "./battlenet-sync.constants";
import { type IProfessionRow } from "./battlenet-sync.types";
import { syncCharacterOf } from "./battlenet-sync-character.service";
import { regionOf } from "../../clients/blizzard/blizzard-client";
import {
  type IBlizzardApi,
  type Region,
} from "../../clients/blizzard/blizzard-client.types";
import { IntegrationError } from "../../clients/http/integration-errors";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import {
  parseProfessions,
  parseRecipes,
} from "../../lib/blizzard/blizzard-map";
import { professionOf } from "../../lib/professions/professions";
import { nowMs } from "../../lib/time/now";

/*
 * Reads the character's professions and replaces the stored ones, which then belong to the sync and not to
 * the player. An empty or failed read leaves what the player chose. Never throws for an integration error.
 */
export async function refreshCharacterProfessions(
  api: IBlizzardApi,
  characterId: string,
  now: Date = new Date(nowMs())
): Promise<{ status: "synced"; count: number } | { status: "kept" }> {
  const character = await syncCharacterOf(characterId);
  const region = character ? regionOf(character.region) : null;

  if (!character || region === null) {
    return { status: "kept" };
  }

  const raw = await readProfessions(api, region, character);

  if (raw === null) {
    return { status: "kept" };
  }

  const recipes = parseRecipes(raw.body);

  // what the character can craft: every known recipe, replaced whole (an empty read clears nothing above)
  if (recipes.length > 0) {
    await replaceRecipes(characterId, recipes, now);
  }

  // only professions we know by name: an unknown one would have nothing to say about what it makes
  const known = knownProfessions(raw.rows);

  if (known.size === 0) {
    return { status: "kept" };
  }

  await replaceProfessions(characterId, known, now);

  return { status: "synced", count: known.size };
}

// The parsed professions and the raw body (the recipes are read from it); null when the read failed.
async function readProfessions(
  api: IBlizzardApi,
  region: Region,
  character: { firstName: string; surname: string }
): Promise<{ rows: IProfessionRow[]; body: unknown } | null> {
  try {
    const body = await api.professions(
      region,
      character.firstName,
      character.surname
    );

    return { rows: parseProfessions(body), body };
  } catch (err) {
    if (!(err instanceof IntegrationError)) {
      throw err;
    }

    return null;
  }
}

function knownProfessions(rows: IProfessionRow[]): Map<string, IProfessionRow> {
  return new Map(
    rows.flatMap((row) => {
      const profession = professionOf(row.name);

      return profession ? [[profession.name, row] as const] : [];
    })
  );
}

async function replaceRecipes(
  characterId: string,
  recipes: ReturnType<typeof parseRecipes>,
  now: Date
): Promise<void> {
  await db().transaction(async (tx) => {
    await tx
      .delete(schema.characterRecipes)
      .where(eq(schema.characterRecipes.characterId, characterId));

    for (let start = 0; start < recipes.length; start += RECIPE_BATCH) {
      await tx
        .insert(schema.characterRecipes)
        .values(
          recipes.slice(start, start + RECIPE_BATCH).map((recipe) => ({
            characterId,
            recipeId: recipe.recipeId,
            profession: recipe.profession,
            name: recipe.name,
            syncedAt: now,
          }))
        )
        .onConflictDoNothing();
    }
  });
}

async function replaceProfessions(
  characterId: string,
  known: Map<string, IProfessionRow>,
  now: Date
): Promise<void> {
  await db().transaction(async (tx) => {
    await tx
      .delete(schema.characterProfessions)
      .where(eq(schema.characterProfessions.characterId, characterId));
    await tx.insert(schema.characterProfessions).values(
      [...known].map(([name, row]) => ({
        characterId,
        name,
        skill: row.skill,
        maxSkill: row.maxSkill,
        source: "blizzard",
        updatedAt: now,
      }))
    );
  });
}
