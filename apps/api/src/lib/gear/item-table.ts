import {
  QUALITY_NAME,
  TWO_HAND_INVENTORY_TYPE,
  TWO_HAND_TYPE_NAME,
} from "./item-table.constants";
import { type IWornPiece } from "./gear.types";
import { ApiErrors } from "../errors";
import {
  type IItemFacts,
  type IItemTable,
  type IStoredPiece,
} from "./item-table.types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isWholeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value);
}

// One row of the file: [item level, quality number, inventory type]. Anything else is left out.
function factsOf(row: unknown): IItemFacts | null {
  const cells: unknown[] = Array.isArray(row) ? row : [];

  if (cells.length !== 3) {
    return null;
  }

  const [itemLevel, quality, inventoryType] = cells;
  const qualityName = isWholeNumber(quality)
    ? QUALITY_NAME[quality]
    : undefined;

  if (
    !isWholeNumber(itemLevel) ||
    itemLevel <= 0 ||
    qualityName === undefined ||
    !isWholeNumber(inventoryType)
  ) {
    return null;
  }

  return {
    itemLevel,
    quality: qualityName,
    twoHand: inventoryType === TWO_HAND_INVENTORY_TYPE,
  };
}

/** Pure: the item table from the parsed file. A file of another shape is an error; a bad row is left out. */
export function parseItemTable(json: unknown): IItemTable {
  const items = isRecord(json) ? json.items : undefined;
  const build = isRecord(json) ? json.build : undefined;

  if (!isRecord(items) || typeof build !== "string") {
    throw ApiErrors.internal("the item table does not have the expected shape");
  }

  const rows = Object.entries(items).flatMap(
    ([id, row]): [number, IItemFacts][] => {
      const facts = factsOf(row);
      const itemId = Number(id);

      return facts !== null && Number.isInteger(itemId)
        ? [[itemId, facts]]
        : [];
    }
  );

  return { build, items: new Map(rows) };
}

/*
 * Pure: a stored worn item as the score reads it. The level comes from the item table first: it is the game
 * client's own number for this game, where Battle.net gives none for most items. Quality and two-handedness are
 * taken from what Battle.net said of the worn item, then from the table, and last from the tooltip's words.
 */
export function wornPieceOf(
  stored: IStoredPiece,
  table: IItemTable
): IWornPiece {
  const facts = table.items.get(stored.itemId);

  return {
    slot: stored.slot,
    itemLevel: facts?.itemLevel ?? stored.itemLevel,
    quality: stored.quality ?? facts?.quality ?? null,
    twoHand:
      stored.inventoryType === null
        ? (facts?.twoHand ?? stored.twoHandByTooltip)
        : stored.inventoryType === TWO_HAND_TYPE_NAME,
  };
}
