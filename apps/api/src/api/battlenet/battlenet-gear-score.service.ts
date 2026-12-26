import { and, eq } from "drizzle-orm";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { gearScoreOf, wornItem } from "../../lib/gear/gear";

/*
 * Works out the character's gear score from what the game says it wears (its real stats and enchants, weighed
 * for its spec) and stores it, so lists that compare players all read the same number. Nothing read: nothing stored.
 */
export async function storeGearScore(
  characterId: string
): Promise<{ score: number; unmapped: string[] } | null> {
  const [ch] = await db()
    .select({ cls: schema.characters.class, spec: schema.characters.spec })
    .from(schema.characters)
    .where(eq(schema.characters.id, characterId));

  if (!ch) {
    return null;
  }

  const worn = await wornGear(characterId);
  const read = worn.filter((piece) => piece.stats !== null);

  if (read.length === 0) {
    return null;
  }

  const weights = await weightsFor(ch.cls, ch.spec);

  if (weights === null) {
    return null;
  }

  const result = gearScoreOf(
    read.map((piece) => wornItem({ ...piece, stats: piece.stats ?? {} })),
    weights
  );

  await db()
    .update(schema.characters)
    .set({ gearScore: result.score })
    .where(eq(schema.characters.id, characterId));

  return result;
}

async function wornGear(characterId: string) {
  return db()
    .select({
      slot: schema.characterEquipment.slot,
      itemType: schema.characterEquipment.itemType,
      stats: schema.characterEquipment.stats,
      enchant: schema.characterEquipment.enchant,
    })
    .from(schema.characterEquipment)
    .where(eq(schema.characterEquipment.characterId, characterId));
}

async function weightsFor(cls: string, spec: string) {
  const [row] = await db()
    .select({ weights: schema.statWeights.weights })
    .from(schema.statWeights)
    .where(
      and(
        eq(schema.statWeights.class, cls.toLowerCase()),
        eq(schema.statWeights.spec, spec)
      )
    );

  return row?.weights ?? null;
}
