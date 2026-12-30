import { and, eq, inArray } from "drizzle-orm";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { chainFor } from "../../lib/raid-entry/raid-entry";
import { signupsFor } from "./raids-detail.service";
import { type ICharacterRow, type RaidRow } from "./raids-detail.types";

/** The quest chain a raid asks of one character and how far it is. Null when the raid asks for none. */
export async function raidEntryOf(raidKey: string, characterId: string) {
  const [row] = await db()
    .select({
      quests: schema.raids.entryQuests,
      faction: schema.characters.faction,
      progress: schema.characterRaidEntry,
    })
    .from(schema.raids)
    .innerJoin(schema.characters, eq(schema.characters.id, characterId))
    .leftJoin(
      schema.characterRaidEntry,
      and(
        eq(schema.characterRaidEntry.raidKey, schema.raids.key),
        eq(schema.characterRaidEntry.characterId, schema.characters.id)
      )
    )
    .where(eq(schema.raids.key, raidKey));

  const quests = row?.quests ?? null;
  const chain =
    row === undefined || quests === null ? null : chainFor(quests, row.faction);

  if (row === undefined || quests === null || chain === null) {
    return null;
  }

  return {
    name: quests.name,
    start: chain.start,
    progress:
      row.progress === null
        ? null
        : {
            finished: row.progress.finished,
            questsDone: row.progress.questsDone,
            questsTotal: row.progress.questsTotal,
            checkedAt: row.progress.syncedAt.toISOString(),
          },
  };
}

/*
 * For a raid's leaders: the signed-up players the game does not list as done with the raid's entry chain, so they
 * cannot walk in. `read` is false when their quests were never read from the game: not known, which is not the
 * same as not done. How far each one is stays between the player and the game. Empty when the raid asks for no
 * chain.
 */
export async function notReadyToEnter(
  raid: RaidRow,
  chars: readonly ICharacterRow[]
) {
  const [def] = await db()
    .select({ quests: schema.raids.entryQuests })
    .from(schema.raids)
    .where(eq(schema.raids.key, raid.raidKey));
  const quests = def?.quests ?? null;

  if (quests === null) {
    return [];
  }

  const signups = await signupsFor(raid, [...chars]);
  const signedUp = signups
    .filter((signup) => signup.answer === "in")
    .map((signup) => signup.character);

  if (signedUp.length === 0) {
    return [];
  }

  const read = await db()
    .select({
      characterId: schema.characterRaidEntry.characterId,
      finished: schema.characterRaidEntry.finished,
    })
    .from(schema.characterRaidEntry)
    .where(
      and(
        eq(schema.characterRaidEntry.raidKey, raid.raidKey),
        inArray(
          schema.characterRaidEntry.characterId,
          signedUp.map((character) => character.id)
        )
      )
    );
  const progress = new Map(read.map((row) => [row.characterId, row]));

  return signedUp
    .flatMap((character) => {
      const chain = chainFor(quests, character.faction);
      const mine = progress.get(character.id);

      return chain === null || mine?.finished === true
        ? []
        : [
            {
              characterId: character.id,
              name: character.firstName,
              cls: character.cls,
              read: mine !== undefined,
            },
          ];
    })
    .toSorted((first, second) => first.name.localeCompare(second.name));
}
