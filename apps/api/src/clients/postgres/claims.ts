import { eq, sql } from "drizzle-orm";
import { db } from "./connection";
import * as schema from "./schema";

/*
 * Row claims. Each is one statement that locks its rows with FOR UPDATE SKIP LOCKED, so two workers
 * never take the same job or outbox row. They live here because they are raw SQL.
 */

export interface IClaimedJob {
  id: string;
  kind: string;
  payload: Record<string, unknown>;
  attempts: number;
  maxAttempts: number;
}

// Takes the next due job and marks it running, stamped with the database clock.
export async function claimNextJob(): Promise<IClaimedJob | null> {
  const [job] = await db()
    .update(schema.jobs)
    .set({
      status: "running",
      lockedAt: sql`now()`,
      attempts: sql`${schema.jobs.attempts} + 1`,
    })
    .where(
      eq(
        schema.jobs.id,
        sql`(select ${schema.jobs.id} from ${schema.jobs}
          where ${schema.jobs.status} = 'queued' and ${schema.jobs.runAt} <= now()
          order by ${schema.jobs.runAt}, ${schema.jobs.id}
          limit 1
          for update skip locked)`
      )
    )
    .returning({
      id: schema.jobs.id,
      kind: schema.jobs.kind,
      payload: schema.jobs.payload,
      attempts: schema.jobs.attempts,
      maxAttempts: schema.jobs.maxAttempts,
    });

  return job ?? null;
}

export interface IClaimedOutboxRow {
  id: string;
  userId: string;
  kind: string;
  text: string;
  raidId: string | null;
  payload: Record<string, unknown>;
  attempts: number;
}

// Takes up to `limit` unsent rows that are due at `nowMs`, counts an attempt and holds each for a lease.
export async function claimOutboxRows(input: {
  limit: number;
  nowMs: number;
  leaseMs: number;
}): Promise<IClaimedOutboxRow[]> {
  return db()
    .update(schema.outbox)
    .set({
      attempts: sql`${schema.outbox.attempts} + 1`,
      nextAttemptAt: new Date(input.nowMs + input.leaseMs),
    })
    .where(
      sql`${schema.outbox.id} in (
        select ${schema.outbox.id} from ${schema.outbox}
        where ${schema.outbox.sentAt} is null
          and ${schema.outbox.failedAt} is null
          and ${schema.outbox.nextAttemptAt} <= ${new Date(input.nowMs).toISOString()}::timestamptz
        order by ${schema.outbox.createdAt}, ${schema.outbox.id}
        limit ${input.limit}
        for update skip locked)`
    )
    .returning({
      id: schema.outbox.id,
      userId: schema.outbox.userId,
      kind: schema.outbox.kind,
      text: schema.outbox.text,
      raidId: schema.outbox.raidId,
      payload: schema.outbox.payload,
      attempts: schema.outbox.attempts,
    });
}
