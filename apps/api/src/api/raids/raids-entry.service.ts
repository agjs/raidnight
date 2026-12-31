import { and, eq, inArray } from "drizzle-orm";
import { createBlizzardClient } from "../../clients/blizzard/blizzard-client";
import { type IBlizzardApi } from "../../clients/blizzard/blizzard-client.types";
import { db } from "../../clients/postgres/connection";
import { blizzardConfig } from "../../config/integrations";
import { ApiErrors } from "../../lib/errors";
import { nowMs } from "../../lib/time/now";
import { refreshCharacterQuests } from "../battlenet";
import * as schema from "../../clients/postgres/schema";
import { chainFor } from "../../lib/raid-entry/raid-entry";
import { signupsFor } from "./raids-detail.service";
import { type ICharacterRow, type RaidRow } from "./raids-detail.types";
import { RECHECK_EVERY_MS } from "./raids-entry.constants";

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

/** The Blizzard API when its keys are set; null on a server without them, which reads nobody's quests. */
function liveGame(): IBlizzardApi | null {
  const config = blizzardConfig();

  return config ? createBlizzardClient(config) : null;
}

/*
 * Reads the character's finished quests from the game again, now. The player presses this after finishing a
 * quest, and a sure yes asks for it before it is refused, so nobody is held back by yesterday's reading. A reading
 * younger than a minute is not repeated. "off": no keys, or a raid that asks for nothing, so nothing was read. "kept": the game gave no answer, what
 * was stored stands. "unknown": the game does not know the character, so nothing is stored about it.
 */
export async function recheckEntry(
  raidKey: string,
  characterId: string,
  game: IBlizzardApi | null = liveGame(),
  now: number = nowMs()
): Promise<{ status: "synced" | "kept" | "unknown" | "off" }> {
  if (game === null) {
    return { status: "off" };
  }

  const before = await raidEntryOf(raidKey, characterId);

  // a raid that asks for no quests has nothing to read
  if (before === null) {
    return { status: "off" };
  }

  const readAt = before.progress?.checkedAt;

  const isFresh =
    readAt !== undefined && now - Date.parse(readAt) < RECHECK_EVERY_MS;

  return isFresh
    ? { status: "synced" }
    : refreshCharacterQuests(game, characterId, new Date(now));
}

/*
 * Refuses a player's own yes, sure or tentative, to a raid whose entry quests their character has not finished:
 * they could not walk in. It refuses only on what the game says right now: the quests are read again first, and
 * when that reading fails, or there are no keys to read with, the yes is taken. Not known is never treated as not
 * done, so a character the game was never asked about is not refused either. A leader can still place anyone.
 */
export async function refuseNotAttuned(
  raid: Pick<RaidRow, "raidKey">,
  character: Pick<ICharacterRow, "id" | "firstName">,
  game: IBlizzardApi | null = liveGame(),
  now: number = nowMs()
): Promise<void> {
  const stored = await raidEntryOf(raid.raidKey, character.id);

  if (stored?.progress?.finished !== false) {
    return;
  }

  const fresh = await recheckEntry(raid.raidKey, character.id, game, now);

  if (fresh.status !== "synced") {
    return;
  }

  const entry = await raidEntryOf(raid.raidKey, character.id);

  if (entry?.progress?.finished === false) {
    throw ApiErrors.conflict(
      `${character.firstName} is not attuned for this raid yet: the ${entry.name} quests are not finished. You can sign up once the game shows them finished.`
    );
  }
}
