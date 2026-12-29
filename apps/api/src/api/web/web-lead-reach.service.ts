import { and, eq, gt, inArray } from "drizzle-orm";
import { ASK_AGAIN_HOURS, ASK_KINDS } from "./web.constants";
import { type IWaitingPlayer } from "./web-lead.types";
import { characterRows, signupsFor, type RaidRow } from "../raids";
import { unreachableAmong } from "../reach";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireValue } from "../../lib/collections/require";
import { nowMs } from "../../lib/time/now";
import { HOUR_MS } from "../../lib/time/time.constants";

// The players who have given an answer for a raid.
export async function answeredIds(raidId: string): Promise<Set<string>> {
  const answers = await db()
    .select({ userId: schema.raidAnswers.userId })
    .from(schema.raidAnswers)
    .where(eq(schema.raidAnswers.raidId, raidId));

  return new Set(answers.map((answer) => answer.userId));
}

/** The players asked about this raid within the last day (the message may still wait for the morning). */
export async function askedLately(
  raidId: string,
  now: number = nowMs()
): Promise<Set<string>> {
  const rows = await db()
    .selectDistinct({ userId: schema.outbox.userId })
    .from(schema.outbox)
    .where(
      and(
        eq(schema.outbox.raidId, raidId),
        inArray(schema.outbox.kind, ASK_KINDS),
        gt(schema.outbox.createdAt, new Date(now - ASK_AGAIN_HOURS * HOUR_MS))
      )
    );

  return new Set(rows.map((row) => row.userId));
}

/*
 * The players of the raid's community the bot cannot message, by the one rule in lib/reach: their names in name
 * order, and how many players there are in all, so a leader reads "5 of 31".
 */
export async function unreachableFor(
  raid: RaidRow
): Promise<{ names: string[]; players: number }> {
  const characters = await characterRows(raid.communityId);
  const userIds = [...new Set(characters.map((character) => character.userId))];
  const unreachable = await unreachableAmong(userIds);
  const firstNames = new Map(
    characters.map((character) => [character.userId, character.firstName])
  );

  return {
    players: userIds.length,
    names: userIds
      .filter((userId) => unreachable.has(userId))
      .map((userId) => requireValue(firstNames.get(userId), "a player name"))
      .sort((left, right) => left.localeCompare(right)),
  };
}

// The players who have not answered a raid, one entry each, with whether their usual hours fit it.
export async function unansweredFor(raid: RaidRow): Promise<IWaitingPlayer[]> {
  const answered = await answeredIds(raid.id);
  const signups = await signupsFor(raid, await characterRows(raid.communityId));
  const waiting = new Map<string, IWaitingPlayer>();

  for (const signup of signups) {
    const userId = signup.character.userId;

    if (!answered.has(userId) && !waiting.has(userId)) {
      waiting.set(userId, {
        userId,
        name: signup.character.firstName,
        free: signup.free,
      });
    }
  }

  return [...waiting.values()].sort((left, right) =>
    left.name.localeCompare(right.name)
  );
}

// How many of the community's players have answered a raid.
export async function answeredCount(
  communityId: string,
  raidId: string
): Promise<number> {
  const answered = await answeredIds(raidId);
  const characters = await characterRows(communityId);
  const userIds = new Set(characters.map((character) => character.userId));

  return [...userIds].filter((userId) => answered.has(userId)).length;
}
