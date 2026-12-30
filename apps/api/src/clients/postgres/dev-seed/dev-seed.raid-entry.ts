import { isNotNull } from "drizzle-orm";
import { chainFor, entryProgressOf } from "../../../lib/raid-entry/raid-entry";
import { type ITransaction } from "../connection";
import * as schema from "../schema";

/** A third of the sample players can enter, a third are three quests short, and a third were never read. */
export async function writeSampleRaidEntry(
  tx: ITransaction,
  character: { characterId: string; faction: string },
  index: number
): Promise<void> {
  if (index % 3 === 1) {
    return;
  }

  const raids = await tx
    .select({ key: schema.raids.key, entryQuests: schema.raids.entryQuests })
    .from(schema.raids)
    .where(isNotNull(schema.raids.entryQuests));

  for (const raid of raids) {
    const chain =
      raid.entryQuests === null
        ? null
        : chainFor(raid.entryQuests, character.faction);

    if (chain !== null) {
      const done = index % 3 === 0 ? chain.quests : chain.quests.slice(0, -3);

      await tx.insert(schema.characterRaidEntry).values({
        characterId: character.characterId,
        raidKey: raid.key,
        ...entryProgressOf(chain, new Set(done)),
      });
    }
  }
}
