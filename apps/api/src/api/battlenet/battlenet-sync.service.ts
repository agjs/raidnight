import { eq, inArray } from "drizzle-orm";
import { itemLevelsOf } from "./battlenet-item-levels.service";
import { BLIZZARD_SOURCE } from "./battlenet-sync.constants";
import {
  type IGearRead,
  type ISyncCharacter,
  type RefreshResult,
} from "./battlenet-sync.types";
import {
  recordSyncError,
  syncCharacterOf,
} from "./battlenet-sync-character.service";
import { regionOf } from "../../clients/blizzard/blizzard-client";
import {
  type IBlizzardApi,
  type Region,
} from "../../clients/blizzard/blizzard-client.types";
import { IntegrationError } from "../../clients/http/integration-errors";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import {
  matchItems,
  mappingSummary,
  parseAsset,
  parseEquipment,
} from "../../lib/blizzard/blizzard-map";
import { type MappedRow } from "../../lib/blizzard/blizzard-map.types";
import { nowMs } from "../../lib/time/now";

/*
 * Writes a character's equipped items from the Blizzard profile API. Errors are recorded on the character's
 * sync row and returned, never thrown, so one character cannot stop a sweep. A failed read leaves the
 * previous rows in place.
 */
export async function refreshCharacterGear(
  api: IBlizzardApi,
  characterId: string,
  now: Date = new Date(nowMs())
): Promise<RefreshResult> {
  const character = await syncCharacterOf(characterId);

  if (!character) {
    return { status: "missing" };
  }

  const region = regionOf(character.region);

  if (region === null) {
    const message = `unknown region ${character.region}`;

    await recordSyncError(characterId, message, now);

    return { status: "error", kind: "bad_region", message };
  }

  const read = await readGear(api, region, character);

  if (read.kind === "failed") {
    await recordSyncError(characterId, read.message, now);

    return { status: "error", kind: read.errorKind, message: read.message };
  }

  const ids = read.parsed.items.map((item) => item.blizzardItemId);
  // the profile gives no item level for this game: it is read from the item itself, where Blizzard has it
  const levels = await itemLevelsOf(api, region, read.parsed.items);
  const rows: MappedRow[] = matchItems(
    read.parsed.items.map((item) => ({
      ...item,
      itemLevel: item.itemLevel ?? levels.get(item.blizzardItemId) ?? null,
    })),
    await knownItemIds(ids)
  );
  // each item's icon, asked one by one; an icon that cannot be read is simply left out
  const icons = await iconsOf(api, region, ids);

  await writeGear(characterId, rows, icons, now);

  const summary = mappingSummary(rows);

  return {
    status: "synced",
    items: rows.length,
    matched: summary.matched,
    unmatched: summary.unmatched.length,
    skipped: read.parsed.skipped,
  };
}

// The equipment read and parsed; an integration error becomes a message for the sync row.
async function readGear(
  api: IBlizzardApi,
  region: Region,
  character: ISyncCharacter
): Promise<IGearRead> {
  try {
    const equipment = await api.equipment(
      region,
      character.firstName,
      character.surname
    );

    return { kind: "ok", parsed: parseEquipment(equipment) };
  } catch (err) {
    if (!(err instanceof IntegrationError)) {
      throw err;
    }

    return {
      kind: "failed",
      errorKind: err.kind,
      message:
        err.kind === "not_found"
          ? "character not found: not visible yet (under level 10, or not logged out since the last change)"
          : err.message,
    };
  }
}

async function knownItemIds(ids: number[]): Promise<Set<number>> {
  if (ids.length === 0) {
    return new Set<number>();
  }

  const rows = await db()
    .select({ id: schema.items.id })
    .from(schema.items)
    .where(inArray(schema.items.id, ids));

  return new Set(rows.map((row) => row.id));
}

async function iconsOf(
  api: IBlizzardApi,
  region: Region,
  ids: number[]
): Promise<Map<number, string>> {
  const icons = new Map<number, string>();

  for (const id of ids) {
    const icon = await iconOf(api, region, id);

    if (icon !== null) {
      icons.set(id, icon);
    }
  }

  return icons;
}

async function iconOf(
  api: IBlizzardApi,
  region: Region,
  itemId: number
): Promise<string | null> {
  try {
    return parseAsset(await api.itemMedia(region, itemId), "icon");
  } catch (err) {
    if (!(err instanceof IntegrationError)) {
      throw err;
    }

    return null;
  }
}

// Replaces the stored gear in one transaction and marks the sync as done.
async function writeGear(
  characterId: string,
  rows: MappedRow[],
  icons: Map<number, string>,
  now: Date
): Promise<void> {
  await db().transaction(async (tx) => {
    await tx
      .delete(schema.characterEquipment)
      .where(eq(schema.characterEquipment.characterId, characterId));
    await tx
      .delete(schema.characterItems)
      .where(eq(schema.characterItems.characterId, characterId));

    if (rows.length > 0) {
      await tx.insert(schema.characterEquipment).values(
        rows.map((row) => ({
          characterId,
          slot: row.slot,
          blizzardItemId: row.blizzardItemId,
          name: row.name,
          itemLevel: row.itemLevel,
          itemId: row.itemId,
          matched: row.matched,
          syncedAt: now,
          quality: row.quality,
          enchant: row.enchant,
          tooltip: row.tooltip,
          stats: row.stats,
          itemType: row.itemType,
          icon: icons.get(row.blizzardItemId) ?? null,
        }))
      );

      const matched = rows.flatMap((row) =>
        row.matched && row.itemId !== null
          ? [{ characterId, slot: row.slot, itemId: row.itemId }]
          : []
      );

      if (matched.length > 0) {
        await tx.insert(schema.characterItems).values(matched);
      }
    }

    await tx
      .insert(schema.characterSync)
      .values({
        characterId,
        source: BLIZZARD_SOURCE,
        syncedAt: now,
        lastError: null,
        lastErrorAt: null,
      })
      .onConflictDoUpdate({
        target: [schema.characterSync.characterId, schema.characterSync.source],
        set: { syncedAt: now, lastError: null, lastErrorAt: null },
      });
  });
}
