import { and, desc, eq, inArray, isNotNull, isNull, max } from "drizzle-orm";
import { type IMyReach } from "./reach.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { env } from "../../config/env";
import { homeServerConfig } from "../../config/integrations";
import { hasText } from "../../clients/http/values.utils";
import { isReachable, reachStateOf, reconnectOf } from "../../lib/reach/reach";
import {
  type ILastFailure,
  type JoinFailure,
  type ReachState,
} from "../../lib/reach/reach.types";
import { nowMs } from "../../lib/time/now";
import { type IViewer } from "../../middleware/viewer.types";

/** Whether Discord sign-in is set up on this server; without it nobody can be sent to Discord. */
export function discordSignInIsConfigured(): boolean {
  return hasText(env.DISCORD_CLIENT_ID) && hasText(env.DISCORD_REDIRECT_URI);
}

/** When a message last got through to each player. A skipped message was never tried, so it does not count. */
async function lastDeliveries(userIds: string[]): Promise<Map<string, Date>> {
  const rows = await db()
    .select({
      userId: schema.outbox.userId,
      sentAt: max(schema.outbox.sentAt),
    })
    .from(schema.outbox)
    .where(
      and(
        inArray(schema.outbox.userId, userIds),
        isNotNull(schema.outbox.sentAt),
        isNull(schema.outbox.lastError)
      )
    )
    .groupBy(schema.outbox.userId);
  const delivered = new Map<string, Date>();

  for (const row of rows) {
    if (row.sentAt !== null) {
      delivered.set(row.userId, row.sentAt);
    }
  }

  return delivered;
}

/*
 * The latest message the bot tried to deliver to each player, when it ended failed: the newest failure, unless a
 * message got through after it.
 */
async function lastFailures(
  userIds: string[]
): Promise<Map<string, ILastFailure>> {
  const rows = await db()
    .selectDistinctOn([schema.outbox.userId], {
      userId: schema.outbox.userId,
      failedAt: schema.outbox.failedAt,
      code: schema.outbox.discordErrorCode,
      text: schema.outbox.lastError,
    })
    .from(schema.outbox)
    .where(
      and(
        inArray(schema.outbox.userId, userIds),
        isNotNull(schema.outbox.failedAt)
      )
    )
    .orderBy(schema.outbox.userId, desc(schema.outbox.failedAt));
  const delivered = await lastDeliveries(userIds);
  const failures = new Map<string, ILastFailure>();

  for (const row of rows) {
    const sentAt = delivered.get(row.userId);

    if (
      row.failedAt !== null &&
      (sentAt === undefined || sentAt.getTime() < row.failedAt.getTime())
    ) {
      failures.set(row.userId, {
        failedAt: row.failedAt,
        code: row.code,
        text: row.text,
      });
    }
  }

  return failures;
}

/** Whether the bot can message each of these players, by the one rule in lib/reach. */
export async function reachOfUsers(
  userIds: string[],
  homeServer: boolean = homeServerConfig() !== null
): Promise<Map<string, ReachState>> {
  if (userIds.length === 0) {
    return new Map();
  }

  const users = await db()
    .select({
      id: schema.users.id,
      messagesOff: schema.users.messagesOff,
      joinedAt: schema.users.homeServerJoinedAt,
      joinError: schema.users.homeServerError,
    })
    .from(schema.users)
    .where(inArray(schema.users.id, userIds));
  const failures = await lastFailures(userIds);

  return new Map(
    users.map((user) => [
      user.id,
      reachStateOf({
        homeServer,
        messagesOff: user.messagesOff,
        joinedAt: user.joinedAt,
        joinError: user.joinError,
        lastFailure: failures.get(user.id) ?? null,
      }),
    ])
  );
}

/** Of these players, the ones the bot cannot message. */
export async function unreachableAmong(
  userIds: string[]
): Promise<Set<string>> {
  const reach = await reachOfUsers(userIds);

  return new Set(
    userIds.filter((userId) => !isReachable(reach.get(userId) ?? "ok"))
  );
}

/*
 * The signed-in player's own reach: the state, and whether the site should send them to Discord by itself, offer
 * it, or neither. The settings are parameters so the rule can be checked with a home server and without.
 */
export async function myReach(
  viewer: Pick<IViewer, "id">,
  settings: { homeServer: boolean; canSignIn: boolean } = {
    homeServer: homeServerConfig() !== null,
    canSignIn: discordSignInIsConfigured(),
  }
): Promise<IMyReach> {
  const reach = await reachOfUsers([viewer.id], settings.homeServer);
  const state = reach.get(viewer.id) ?? "ok";
  const [user] = await db()
    .select({ triedAt: schema.users.homeServerTriedAt })
    .from(schema.users)
    .where(eq(schema.users.id, viewer.id));

  return {
    state,
    homeServer: settings.homeServer,
    reconnect: reconnectOf(state, {
      canSignIn: settings.canSignIn,
      triedAt: user?.triedAt ?? null,
      nowMs: nowMs(),
    }),
  };
}

/** The player is in the home server: Discord said so just now. */
export async function recordJoined(userId: string, now: number): Promise<void> {
  await db()
    .update(schema.users)
    .set({ homeServerJoinedAt: new Date(now), homeServerError: null })
    .where(eq(schema.users.id, userId));
}

/*
 * The try to add the player did not work. When they were last confirmed in the server stays as it was: a player
 * who is in it is still in it when Discord is down for a minute.
 */
export async function recordJoinFailure(
  userId: string,
  reason: JoinFailure
): Promise<void> {
  await db()
    .update(schema.users)
    .set({ homeServerError: reason })
    .where(eq(schema.users.id, userId));
}

/** The site is sending the player to Discord to be added: it does not do so again by itself for some days. */
export async function recordReconnectTried(
  userId: string,
  now: number
): Promise<void> {
  await db()
    .update(schema.users)
    .set({ homeServerTriedAt: new Date(now) })
    .where(eq(schema.users.id, userId));
}
