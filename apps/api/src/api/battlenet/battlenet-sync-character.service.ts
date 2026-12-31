import { eq } from "drizzle-orm";
import { BLIZZARD_SOURCE } from "./battlenet-sync.constants";
import { type ISyncCharacter } from "./battlenet-sync.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";

// The character fields a Blizzard read needs, or undefined when the character is gone.
export async function syncCharacterOf(
  characterId: string
): Promise<ISyncCharacter | undefined> {
  const [character] = await db()
    .select({
      region: schema.characters.region,
      firstName: schema.characters.firstName,
      surname: schema.characters.surname,
      faction: schema.characters.faction,
    })
    .from(schema.characters)
    .where(eq(schema.characters.id, characterId));

  return character;
}

// Keeps the last error on the character's sync row, so the player can see why the sync did not happen.
export async function recordSyncError(
  characterId: string,
  message: string,
  now: Date
): Promise<void> {
  await db()
    .insert(schema.characterSync)
    .values({
      characterId,
      source: BLIZZARD_SOURCE,
      lastError: message,
      lastErrorAt: now,
    })
    .onConflictDoUpdate({
      target: [schema.characterSync.characterId, schema.characterSync.source],
      set: { lastError: message, lastErrorAt: now },
    });
}
