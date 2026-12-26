import { db } from "../clients/postgres/connection";
import * as schema from "../clients/postgres/schema";
import { uuidOf } from "../lib/ids/ids";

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
