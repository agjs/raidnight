import { and, asc, eq, gt, inArray, isNotNull } from "drizzle-orm";
import { NEWS_KINDS } from "../../bot/outbox/outbox.constants";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { isCannotMessage } from "../../lib/reach/reach";

/*
 * A player the bot can reach again gets the raid news it could not deliver: for each raid that is still open
 * (proposed or confirmed, not started), the latest news about it, when that one was refused. The refused row
 * itself is put back in the queue, so nothing is written twice, and the update only takes a row that is still
 * failed, so two sign-ins at once revive it once. Older refused news stays failed: the latest tells it all.
 * Delivery keeps its own rules (quiet hours, overtaken news). Returns how many rows went back.
 */
export async function requeueUndelivered(
  userId: string,
  now: number
): Promise<number> {
  const news = await db()
    .select({
      id: schema.outbox.id,
      raidId: schema.outbox.raidId,
      failedAt: schema.outbox.failedAt,
      code: schema.outbox.discordErrorCode,
      text: schema.outbox.lastError,
    })
    .from(schema.outbox)
    .innerJoin(
      schema.scheduledRaids,
      eq(schema.scheduledRaids.id, schema.outbox.raidId)
    )
    .where(
      and(
        eq(schema.outbox.userId, userId),
        inArray(schema.outbox.kind, NEWS_KINDS),
        inArray(schema.scheduledRaids.status, ["proposed", "confirmed"]),
        gt(schema.scheduledRaids.startsAt, new Date(now))
      )
    )
    .orderBy(asc(schema.outbox.createdAt), asc(schema.outbox.id));
  const latestPerRaid = new Map<string | null, (typeof news)[number]>();

  for (const row of news) {
    latestPerRaid.set(row.raidId, row);
  }

  const refused = [...latestPerRaid.values()].filter(
    (row) => row.failedAt !== null && isCannotMessage(row.code, row.text)
  );
  let revived = 0;

  for (const row of refused) {
    const back = await db()
      .update(schema.outbox)
      .set({
        failedAt: null,
        lastError: null,
        discordErrorCode: null,
        attempts: 0,
        nextAttemptAt: new Date(now),
      })
      .where(
        and(eq(schema.outbox.id, row.id), isNotNull(schema.outbox.failedAt))
      )
      .returning({ id: schema.outbox.id });

    revived += back.length;
  }

  return revived;
}
