import { and, eq } from "drizzle-orm";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";

export type IRaidCardRow = typeof schema.raidCards.$inferSelect;

// The card a player has for a raid, if one was sent before.
export async function cardFor(
  raidId: string,
  userId: string
): Promise<IRaidCardRow | null> {
  const [card] = await db()
    .select()
    .from(schema.raidCards)
    .where(
      and(
        eq(schema.raidCards.raidId, raidId),
        eq(schema.raidCards.userId, userId)
      )
    );

  return card ?? null;
}

// Remembers where the card is now; a later change edits it there.
export async function rememberCard(
  raidId: string,
  userId: string,
  channelId: string,
  messageId: string,
  nowMs: number
): Promise<void> {
  await db()
    .insert(schema.raidCards)
    .values({ raidId, userId, channelId, messageId })
    .onConflictDoUpdate({
      target: [schema.raidCards.raidId, schema.raidCards.userId],
      set: { channelId, messageId, updatedAt: new Date(nowMs) },
    });
}
