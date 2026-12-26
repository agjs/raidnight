import { and, asc, eq, gt, inArray } from "drizzle-orm";
import { ASK_AGAIN_HOURS, ASK_KINDS } from "./web.constants";
import { type IWaitingPlayer } from "./web-lead.types";
import { characterRows, signupsFor, type RaidRow } from "../raids";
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

/** The players the bot could not reach about this raid, from the switched-off list and the latest messages. */
async function unreachableUserIds(
  raidId: string,
  userIds: string[]
): Promise<Set<string>> {
  const switchedOff = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(
      and(inArray(schema.users.id, userIds), eq(schema.users.messagesOff, true))
    );
  const messages = await db()
    .select({
      userId: schema.outbox.userId,
      failedAt: schema.outbox.failedAt,
    })
    .from(schema.outbox)
    .where(eq(schema.outbox.raidId, raidId))
    .orderBy(asc(schema.outbox.createdAt));
  // the latest message about the raid decides: one that got through later means the player is reachable again
  const lastFailed = new Map<string, boolean>();

  for (const message of messages) {
    lastFailed.set(message.userId, message.failedAt !== null);
  }

  const unreachable = new Set(switchedOff.map((user) => user.id));

  for (const userId of userIds) {
    if (lastFailed.get(userId) === true) {
      unreachable.add(userId);
    }
  }

  return unreachable;
}

// The names of the players the bot could not tell about this raid, in name order.
export async function unreachableFor(raid: RaidRow): Promise<string[]> {
  const characters = await characterRows(raid.communityId);
  const userIds = [...new Set(characters.map((character) => character.userId))];

  if (userIds.length === 0) {
    return [];
  }

  const unreachable = await unreachableUserIds(raid.id, userIds);
  const firstNames = new Map(
    characters.map((character) => [character.userId, character.firstName])
  );

  return userIds
    .filter((userId) => unreachable.has(userId))
    .map((userId) => requireValue(firstNames.get(userId), "a player name"))
    .sort((left, right) => left.localeCompare(right));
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
