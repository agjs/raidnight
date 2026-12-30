import { and, eq } from "drizzle-orm";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { chainFor } from "../../lib/raid-entry/raid-entry";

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
