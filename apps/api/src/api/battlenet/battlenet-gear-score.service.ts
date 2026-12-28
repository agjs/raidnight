import { eq } from "drizzle-orm";
import {
  ITEM_TABLE_FILE,
  ITEM_TABLE_HOLDER,
} from "./battlenet-gear-score.constants";
import { type IScoredCharacter } from "./battlenet-gear-score.types";
import { db } from "../../clients/postgres/connection";
import { readJsonFile } from "../../clients/postgres/seed/game-data.read";
import * as schema from "../../clients/postgres/schema";
import { logger } from "../../config/logger";
import { gearSummaryOf, isTwoHand } from "../../lib/gear/gear";
import { parseItemTable, wornPieceOf } from "../../lib/gear/item-table";
import { type IItemTable } from "../../lib/gear/item-table.types";

/** The item table of data/seed/item-levels.json, read once for the life of the process. */
export function itemTable(): IItemTable {
  ITEM_TABLE_HOLDER.table ??= parseItemTable(readJsonFile(ITEM_TABLE_FILE));

  return ITEM_TABLE_HOLDER.table;
}

/*
 * Works out the character's gear score from what the game says it wears (each item's level, rarity and slot,
 * the way the game's gear score addons count it) and stores it with the average item level, so lists that compare
 * players all read the same numbers. The level of an item comes from our own item table: no outside call. An item
 * the table does not know does not hold the score back; it is counted as the average of the others, and the number
 * of such items is stored beside the score. Nothing read: nothing stored.
 */
async function scoreCharacter(characterId: string): Promise<IScoredCharacter> {
  const [character] = await db()
    .select({ cls: schema.characters.class })
    .from(schema.characters)
    .where(eq(schema.characters.id, characterId));
  const rows = character ? await storedPieces(characterId) : [];

  if (!character || rows.length === 0) {
    return { score: null, unknownItemIds: [] };
  }

  const table = itemTable();
  const worn = rows.map((row) => ({
    itemId: row.itemId,
    piece: wornPieceOf(row, table),
  }));
  const summary = gearSummaryOf(
    worn.map((entry) => entry.piece),
    character.cls
  );

  await db()
    .update(schema.characters)
    .set({
      gearScore: summary.score,
      gearItemLevel: summary.itemLevel,
      gearUnknownItems: summary.unknown,
    })
    .where(eq(schema.characters.id, characterId));

  return {
    score: summary.score,
    unknownItemIds: worn.flatMap((entry) =>
      entry.piece.itemLevel === null ? [entry.itemId] : []
    ),
  };
}

// One line names the items the table does not know, so that the table can be extended.
function logUnknown(itemIds: readonly number[], characters: number): void {
  if (itemIds.length === 0) {
    return;
  }

  logger.info("worn items the item table does not know", {
    event: "gear_scores.unknown_items",
    itemIds: [...new Set(itemIds)].sort((first, second) => first - second),
    characters,
    build: itemTable().build,
  });
}

/** Stores one character's gear score, average item level and count of unknown items. Returns the score. */
export async function storeGearScore(
  characterId: string
): Promise<number | null> {
  const scored = await scoreCharacter(characterId);

  logUnknown(scored.unknownItemIds, 1);

  return scored.score;
}

/*
 * Every character whose worn gear we hold gets its score worked out again from our own rows: no outside call.
 * Run when the jobs start, so scores stored by an earlier way of counting, or by an earlier item table, are
 * replaced at once.
 */
export async function recomputeGearScores(): Promise<number> {
  const rows = await db()
    .selectDistinct({ characterId: schema.characterEquipment.characterId })
    .from(schema.characterEquipment);
  const unknown: number[] = [];

  for (const row of rows) {
    const scored = await scoreCharacter(row.characterId);

    unknown.push(...scored.unknownItemIds);
  }

  logUnknown(unknown, rows.length);

  return rows.length;
}

// The worn items as they are stored, for the item table to complete.
async function storedPieces(characterId: string) {
  const rows = await db()
    .select({
      slot: schema.characterEquipment.slot,
      itemId: schema.characterEquipment.blizzardItemId,
      itemLevel: schema.characterEquipment.itemLevel,
      quality: schema.characterEquipment.quality,
      inventoryType: schema.characterEquipment.inventoryType,
      tooltip: schema.characterEquipment.tooltip,
    })
    .from(schema.characterEquipment)
    .where(eq(schema.characterEquipment.characterId, characterId));

  return rows.map((row) => ({
    slot: row.slot,
    itemId: row.itemId,
    itemLevel: row.itemLevel,
    quality: row.quality,
    inventoryType: row.inventoryType,
    twoHandByTooltip: isTwoHand(row.tooltip),
  }));
}
