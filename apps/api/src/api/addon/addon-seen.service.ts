import { and, count, eq } from "drizzle-orm";

import { NOT_LOOT } from "./addon-seen.constants";
import { itemTable } from "../battlenet";
import { raidItems, type RaidRow } from "../raids";
import { type ITransaction } from "../../clients/postgres/connection";
import { readLootFile } from "../../clients/postgres/seed/game-data.read";
import * as schema from "../../clients/postgres/schema";
import { logger } from "../../config/logger";
import { CLASSES } from "../../lib/classes/classes.constants";
import { seenDropsOf } from "../../lib/loot/loot-seen";
import {
  UNKNOWN_KIND,
  UNKNOWN_QUALITY,
} from "../../lib/loot/loot-seen.constants";
import {
  type ILootedItem,
  type ISeenDrop,
  type ISeenDrops,
} from "../../lib/loot/loot-seen.types";

function notLoot(): ReadonlySet<number> {
  NOT_LOOT.ids ??= new Set(readLootFile().notLoot);

  return NOT_LOOT.ids;
}

/** The looted items of a report that the raid's loot table lacks: which are kept for the raid, and which are not. */
export async function seenDropsIn(
  raid: RaidRow,
  loot: readonly ILootedItem[]
): Promise<ISeenDrops> {
  // an item seen before is judged again, so that its count follows the reports
  const items = await raidItems(raid.raidKey);
  const known = new Set(
    items.filter((item) => !item.seen).map((item) => item.id)
  );
  const table = itemTable();

  return seenDropsOf({
    loot,
    known,
    notLoot: notLoot(),
    qualityOf: (itemId) => table.items.get(itemId)?.quality ?? null,
  });
}

// How many times the reports of this raid's runs recorded the item, the report being saved included.
async function timesSeen(
  tx: ITransaction,
  raidKey: string,
  itemId: number
): Promise<number> {
  const [row] = await tx
    .select({ times: count() })
    .from(schema.lootAwards)
    .innerJoin(
      schema.scheduledRaids,
      eq(schema.scheduledRaids.id, schema.lootAwards.raidId)
    )
    .where(
      and(
        eq(schema.scheduledRaids.raidKey, raidKey),
        eq(schema.lootAwards.itemId, itemId)
      )
    );

  return row?.times ?? 0;
}

// An item we only know by name: what the item table says of it, and usable by everyone.
function itemRowOf(drop: ISeenDrop) {
  const facts = itemTable().items.get(drop.itemId);

  return {
    id: drop.itemId,
    name: drop.itemName,
    quality: facts?.quality ?? UNKNOWN_QUALITY,
    slot: UNKNOWN_KIND,
    ilvl: facts?.itemLevel ?? null,
    classes: CLASSES.map((cls) => cls.toLowerCase()),
    stats: {},
  };
}

/*
 * Keeps the items a saved report recorded that the raid's loot table lacks, so the raid's loot shows them from now
 * on and they can be reserved. Runs inside the report's transaction, after its loot is stored. One log line names
 * them, and what was left out, so the loot data can be completed.
 */
export async function keepSeenDrops(
  tx: ITransaction,
  raid: RaidRow,
  drops: ISeenDrops,
  now: Date
): Promise<void> {
  for (const drop of drops.kept) {
    await tx.insert(schema.items).values(itemRowOf(drop)).onConflictDoNothing();

    const seen = {
      bossId: drop.bossId,
      seen: true,
      timesSeen: await timesSeen(tx, raid.raidKey, drop.itemId),
      lastSeenAt: now,
    };

    await tx
      .insert(schema.raidExtraDrops)
      .values({ raidKey: raid.raidKey, itemId: drop.itemId, ...seen })
      .onConflictDoUpdate({
        target: [schema.raidExtraDrops.raidKey, schema.raidExtraDrops.itemId],
        set: seen,
      });
  }

  if (drops.kept.length > 0 || drops.skipped.length > 0) {
    logger.info("a raid's report names items its loot table lacks", {
      event: "loot.seen_in_raid",
      raidKey: raid.raidKey,
      raidId: raid.id,
      kept: drops.kept,
      skipped: drops.skipped,
    });
  }
}
