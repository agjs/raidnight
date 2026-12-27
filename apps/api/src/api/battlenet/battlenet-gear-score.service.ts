import { eq } from "drizzle-orm";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { gearScoreOf, isTwoHand } from "../../lib/gear/gear";
import { type IWornPiece } from "../../lib/gear/gear.types";

/*
 * Works out the character's gear score from what the game says it wears (each item's level, rarity and slot,
 * the way the game's gear score addons count it) and stores it, so lists that compare players all read the
 * same number. Nothing read: nothing stored. Gear read but the level of some worn item is not known: the score
 * is cleared. A sum that leaves items out would look like weak gear, and a number from an earlier way of
 * counting must never stand next to the new ones.
 */
export async function storeGearScore(
  characterId: string
): Promise<number | null> {
  const [character] = await db()
    .select({ cls: schema.characters.class })
    .from(schema.characters)
    .where(eq(schema.characters.id, characterId));
  const worn = character ? await wornPieces(characterId) : [];

  if (!character || worn.length === 0) {
    return null;
  }

  const isComplete = worn.every(
    (piece) => piece.itemLevel !== null && piece.quality !== null
  );
  const score = isComplete ? gearScoreOf(worn, character.cls) : null;

  await db()
    .update(schema.characters)
    .set({ gearScore: score })
    .where(eq(schema.characters.id, characterId));

  return score;
}

/*
 * Every character whose worn gear we hold gets its score worked out again from our own rows: no outside call.
 * Run when the jobs start, so scores stored by an earlier way of counting are replaced at once.
 */
export async function recomputeGearScores(): Promise<number> {
  const rows = await db()
    .selectDistinct({ characterId: schema.characterEquipment.characterId })
    .from(schema.characterEquipment);

  for (const row of rows) {
    await storeGearScore(row.characterId);
  }

  return rows.length;
}

/*
 * The worn items as the score reads them. Blizzard knows the level of few of this game's items, so one it did
 * not give is taken from our own item table (the raid loot, with its levels).
 */
async function wornPieces(characterId: string): Promise<IWornPiece[]> {
  const rows = await db()
    .select({
      slot: schema.characterEquipment.slot,
      itemLevel: schema.characterEquipment.itemLevel,
      ownLevel: schema.items.ilvl,
      quality: schema.characterEquipment.quality,
      tooltip: schema.characterEquipment.tooltip,
    })
    .from(schema.characterEquipment)
    .leftJoin(
      schema.items,
      eq(schema.items.id, schema.characterEquipment.itemId)
    )
    .where(eq(schema.characterEquipment.characterId, characterId));

  return rows.map((row) => ({
    slot: row.slot,
    itemLevel: row.itemLevel ?? row.ownLevel,
    quality: row.quality,
    twoHand: isTwoHand(row.tooltip),
  }));
}
