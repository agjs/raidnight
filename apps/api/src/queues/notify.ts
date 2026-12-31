import { and, eq, inArray, isNull } from "drizzle-orm";
import { db } from "../clients/postgres/connection";
import * as schema from "../clients/postgres/schema";
import { uuidOf } from "../lib/ids/ids";
import { nowMs } from "../lib/time/now";

// The most outbox rows written in one insert.
const INSERT_BATCH = 500;

export interface IQueued {
  userId: string;
  kind: string;
  text: string; // fallback text, used if the builder cannot load its data
  raidId?: string | null;
  payload?: Record<string, unknown>;
}

// Writes messages to the outbox, for the bot to send. Used by the services after they change something.
export async function queueMessages(rows: IQueued[]): Promise<void> {
  for (let start = 0; start < rows.length; start += INSERT_BATCH) {
    await db()
      .insert(schema.outbox)
      .values(
        rows.slice(start, start + INSERT_BATCH).map((row) => ({
          userId: row.userId,
          kind: row.kind,
          text: row.text,
          raidId: row.raidId ?? null,
          payload: row.payload ?? {},
        }))
      );
  }
}

/*
 * One waiting message of a kind per player and raid. It waits `waitMs` before it is sent, and a newer one takes
 * the place of one still waiting: a leader who moves a player six times in a row tells them once, when done.
 */
export async function queueLatest(
  shared: { kind: string; raidId: string },
  rows: Pick<IQueued, "userId" | "text" | "payload">[],
  waitMs: number
): Promise<void> {
  if (rows.length === 0) {
    return;
  }

  const nextAttemptAt = new Date(nowMs() + waitMs);

  await db().transaction(async (tx) => {
    await tx.delete(schema.outbox).where(
      and(
        eq(schema.outbox.kind, shared.kind),
        eq(schema.outbox.raidId, shared.raidId),
        inArray(
          schema.outbox.userId,
          rows.map((row) => row.userId)
        ),
        // not sent, not failed, and not in the bot's hands right now
        isNull(schema.outbox.sentAt),
        isNull(schema.outbox.failedAt),
        eq(schema.outbox.attempts, 0)
      )
    );
    await tx.insert(schema.outbox).values(
      rows.map((row) => ({
        userId: row.userId,
        kind: shared.kind,
        text: row.text,
        raidId: shared.raidId,
        payload: row.payload ?? {},
        nextAttemptAt,
      }))
    );
  });
}

// The "notify" job: a message a job wrote for a player, put in the outbox as it was.
export async function notifyPlayer(
  payload: Record<string, unknown>
): Promise<void> {
  const raidId = payload.raidId;

  await db()
    .insert(schema.outbox)
    .values({
      userId: uuidOf(payload.userId),
      kind: String(payload.kind),
      text: String(payload.text),
      raidId: raidId === null || raidId === undefined ? null : uuidOf(raidId),
    });
}
