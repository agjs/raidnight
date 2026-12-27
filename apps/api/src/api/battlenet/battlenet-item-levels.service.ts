import { and, inArray, isNotNull } from "drizzle-orm";
import {
  type IBlizzardApi,
  type Region,
} from "../../clients/blizzard/blizzard-client.types";
import { IntegrationError } from "../../clients/http/integration-errors";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { parseItemLevel } from "../../lib/blizzard/blizzard-map";

/*
 * The item level of each worn item the profile gave none for. A level we already stored for the same item is
 * used again (an item's level never changes); the others are asked from Blizzard one by one. An item whose
 * level cannot be read is left out.
 */
export async function itemLevelsOf(
  api: IBlizzardApi,
  region: Region,
  items: readonly { blizzardItemId: number; itemLevel: number | null }[]
): Promise<Map<number, number>> {
  const ids = [
    ...new Set(
      items
        .filter((item) => item.itemLevel === null)
        .map((item) => item.blizzardItemId)
    ),
  ];
  const levels = await storedLevelsOf(ids);

  for (const id of ids.filter((itemId) => !levels.has(itemId))) {
    const level = await readLevel(api, region, id);

    if (level !== null) {
      levels.set(id, level);
    }
  }

  return levels;
}

async function storedLevelsOf(ids: number[]): Promise<Map<number, number>> {
  if (ids.length === 0) {
    return new Map<number, number>();
  }

  const rows = await db()
    .selectDistinct({
      id: schema.characterEquipment.blizzardItemId,
      level: schema.characterEquipment.itemLevel,
    })
    .from(schema.characterEquipment)
    .where(
      and(
        inArray(schema.characterEquipment.blizzardItemId, ids),
        isNotNull(schema.characterEquipment.itemLevel)
      )
    );

  return new Map(
    rows.flatMap((row) => (row.level === null ? [] : [[row.id, row.level]]))
  );
}

async function readLevel(
  api: IBlizzardApi,
  region: Region,
  itemId: number
): Promise<number | null> {
  try {
    return parseItemLevel(await api.item(region, itemId));
  } catch (err) {
    if (!(err instanceof IntegrationError)) {
      throw err;
    }

    return null;
  }
}
