import { eq, isNotNull } from "drizzle-orm";
import { syncCharacterOf } from "./battlenet-sync-character.service";
import { regionOf } from "../../clients/blizzard/blizzard-client";
import {
  type IBlizzardApi,
  type Region,
} from "../../clients/blizzard/blizzard-client.types";
import {
  hasErrorKind,
  IntegrationError,
} from "../../clients/http/integration-errors";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { parseCompletedQuests } from "../../lib/blizzard/blizzard-map";
import { chainFor, entryProgressOf } from "../../lib/raid-entry/raid-entry";
import { nowMs } from "../../lib/time/now";
import { type ISyncCharacter, type RaidEntryRow } from "./battlenet-sync.types";

/*
 * Reads which quests the character has finished and stores how far it is in each raid's entry chain. A failed read
 * leaves what was stored; a character the game does not know has nothing stored, so nobody is told they are ready,
 * or not, on another character's quests. Never throws for an integration error.
 */
export async function refreshCharacterQuests(
  api: IBlizzardApi,
  characterId: string,
  now: Date = new Date(nowMs())
): Promise<{ status: "synced" | "kept" | "unknown" }> {
  const character = await syncCharacterOf(characterId);
  const region = character ? regionOf(character.region) : null;

  if (!character || region === null) {
    return { status: "kept" };
  }

  const read = await readQuests(api, region, character);

  if (read === "not_found") {
    await replaceEntry(characterId, []);

    return { status: "unknown" };
  }

  if (read === null) {
    return { status: "kept" };
  }

  await replaceEntry(
    characterId,
    await entryRowsOf(characterId, character.faction, read, now)
  );

  return { status: "synced" };
}

// The finished quests; null when the read failed or its answer held no list.
async function readQuests(
  api: IBlizzardApi,
  region: Region,
  character: ISyncCharacter
): Promise<Set<number> | "not_found" | null> {
  try {
    return parseCompletedQuests(
      await api.completedQuests(region, character.firstName, character.surname)
    );
  } catch (err) {
    if (!(err instanceof IntegrationError)) {
      throw err;
    }

    return hasErrorKind(err, "not_found") ? "not_found" : null;
  }
}

async function entryRowsOf(
  characterId: string,
  faction: string,
  completed: Set<number>,
  now: Date
): Promise<RaidEntryRow[]> {
  const raids = await db()
    .select({ key: schema.raids.key, entryQuests: schema.raids.entryQuests })
    .from(schema.raids)
    .where(isNotNull(schema.raids.entryQuests));

  return raids.flatMap((raid) => {
    const chain =
      raid.entryQuests === null ? null : chainFor(raid.entryQuests, faction);

    return chain === null
      ? []
      : [
          {
            characterId,
            raidKey: raid.key,
            ...entryProgressOf(chain, completed),
            syncedAt: now,
          },
        ];
  });
}

async function replaceEntry(
  characterId: string,
  rows: RaidEntryRow[]
): Promise<void> {
  await db().transaction(async (tx) => {
    await tx
      .delete(schema.characterRaidEntry)
      .where(eq(schema.characterRaidEntry.characterId, characterId));

    if (rows.length > 0) {
      await tx.insert(schema.characterRaidEntry).values(rows);
    }
  });
}
