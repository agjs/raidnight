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

export async function markFailed(
  id: string,
  nowMs: number,
  error: string
): Promise<void> {
  await db()
    .update(schema.outbox)
    .set({ failedAt: new Date(nowMs), lastError: error })
    .where(eq(schema.outbox.id, id));
}

// A failed send is retried after a backoff, until the attempts run out; then the row is failed.
export async function retryLater(
  row: IOutboxRow,
  nowMs: number,
  error: string
): Promise<void> {
  if (row.attempts >= MAX_ATTEMPTS) {
    await markFailed(row.id, nowMs, error);

    return;
  }

  await db()
    .update(schema.outbox)
    .set({
      nextAttemptAt: new Date(nowMs + backoffMs(row.attempts)),
      lastError: error,
    })
    .where(eq(schema.outbox.id, row.id));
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
