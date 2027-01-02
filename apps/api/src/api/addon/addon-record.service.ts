import { desc, eq } from "drizzle-orm";

import { raidAwardRows, rosterOf } from "./addon.service";
import { raidDetail, type RaidRow } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { recordOf } from "../../lib/addon/addon-record";
import { type IRecord } from "../../lib/addon/addon-record.types";
import { readReport } from "../../lib/addon/addon-report";
import { type IAddonReport } from "../../lib/addon/addon.types";
import { groupBy } from "../../lib/collections/group-by";

// The last report a leader saved for the raid, read again as a pasted one is. Null when there is none.
async function storedReport(raidId: string): Promise<IAddonReport | null> {
  const [row] = await db()
    .select({ report: schema.addonReports.report })
    .from(schema.addonReports)
    .where(eq(schema.addonReports.raidId, raidId))
    .orderBy(desc(schema.addonReports.createdAt))
    .limit(1);

  if (row === undefined) {
    return null;
  }

  const read = readReport(row.report);

  return read.ok ? read.report : null;
}

// The raid's loot table: per item id, the bosses that drop it.
async function dropsOf(raidKey: string): Promise<Map<number, number[]>> {
  const rows = await db()
    .select({
      itemId: schema.bossDrops.itemId,
      bossId: schema.bossDrops.bossId,
    })
    .from(schema.bossDrops)
    .innerJoin(schema.bosses, eq(schema.bosses.id, schema.bossDrops.bossId))
    .where(eq(schema.bosses.raidKey, raidKey));

  return new Map(
    [...groupBy(rows, (row) => row.itemId)].map(([itemId, drops]) => [
      itemId,
      drops.map((drop) => drop.bossId),
    ])
  );
}

// The record of a raid night for its page: the fights, what each player did in them, and who got what.
export async function raidRecord(raid: RaidRow): Promise<IRecord> {
  const { allBosses: bosses } = await raidDetail(raid);

  return recordOf({
    report: await storedReport(raid.id),
    roster: await rosterOf(raid),
    bosses,
    awards: await raidAwardRows(raid.id),
    drops: await dropsOf(raid.raidKey),
  });
}
