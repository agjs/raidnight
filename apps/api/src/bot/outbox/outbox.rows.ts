import { eq } from "drizzle-orm";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { type IOutboxRow } from "../compose/compose.types";
import { MAX_ATTEMPTS } from "./outbox.constants";
import { backoffMs } from "./outbox.utils";

// Marks a row as sent; with a channel, also records where the message went.
export async function markSent(
  id: string,
  nowMs: number,
  note: string | null,
  channelId?: string,
  messageId?: string
): Promise<void> {
  await db()
    .update(schema.outbox)
    .set({
      sentAt: new Date(nowMs),
      lastError: note,
      ...(channelId === undefined || channelId === ""
        ? {}
        : { discordChannelId: channelId, discordMessageId: messageId }),
    })
    .where(eq(schema.outbox.id, id));
}

// Ends a row as failed. code is Discord's JSON error code when the failure came with one.
export async function markFailed(
  id: string,
  nowMs: number,
  error: string,
  code: number | null = null
): Promise<void> {
  await db()
    .update(schema.outbox)
    .set({
      failedAt: new Date(nowMs),
      lastError: error,
      discordErrorCode: code,
    })
    .where(eq(schema.outbox.id, id));
}

/*
 * A failed send is retried after a backoff, until the attempts run out; then the row is failed. Returns whether
 * the row ended here.
 */
export async function retryLater(
  row: IOutboxRow,
  nowMs: number,
  error: string,
  code: number | null = null
): Promise<boolean> {
  if (row.attempts >= MAX_ATTEMPTS) {
    await markFailed(row.id, nowMs, error, code);

    return true;
  }

  await db()
    .update(schema.outbox)
    .set({
      nextAttemptAt: new Date(nowMs + backoffMs(row.attempts)),
      lastError: error,
    })
    .where(eq(schema.outbox.id, row.id));

  return false;
}

// Puts a row back until a later instant, without counting the attempt (quiet hours are not a failure).
export async function postponeUntil(
  row: IOutboxRow,
  untilMs: number
): Promise<void> {
  await db()
    .update(schema.outbox)
    .set({ nextAttemptAt: new Date(untilMs), attempts: row.attempts - 1 })
    .where(eq(schema.outbox.id, row.id));
}
