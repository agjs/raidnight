import { ApiErrors } from "../../../lib/errors";
import { and, eq, inArray, or, sql } from "drizzle-orm";
import { type ITransaction } from "../connection";
import * as schema from "../schema";
import { requireFirst } from "../../../lib/collections/require";
import { flattenItem } from "./game-data.items";
import {
  type ILootBoss,
  type ILootFile,
  type ILootRaid,
  type IRaidEntry,
} from "./game-data.read";

export type ILog = (message: string) => void;

function lootRaidFor(loot: ILootFile, raid: IRaidEntry): ILootRaid {
  const lootRaid = loot.raids.find((candidate) => candidate.key === raid.key);

  if (!lootRaid) {
    throw ApiErrors.internal(`no loot for ${raid.key}`);
  }

  return lootRaid;
}

/** The loot boss for a raid boss: matched by name, else by position in the raid. */
function lootBossFor(
  lootRaid: ILootRaid,
  boss: { name: string },
  index: number
): ILootBoss {
  const lootBoss =
    lootRaid.bosses.find((candidate) => candidate.name === boss.name) ??
    lootRaid.bosses.at(index);

  if (!lootBoss) {
    throw ApiErrors.internal(`no loot for boss ${boss.name}`);
  }

  return lootBoss;
}

function raidRowOf(raid: IRaidEntry, lootRaid: ILootRaid) {
  return {
    name: raid.name,
    size: raid.size,
    sourceSlug: raid.sourceSlug,
    guide: raid.guide,
    note: raid.note,
    requiresLevel: raid.requiresLevel,
    requires: lootRaid.requires,
  };
}

async function writeRaid(
  tx: ITransaction,
  raid: IRaidEntry,
  lootRaid: ILootRaid
): Promise<void> {
  const raidRow = raidRowOf(raid, lootRaid);

  await tx
    .insert(schema.raids)
    .values({ key: raid.key, ...raidRow })
    .onConflictDoUpdate({ target: schema.raids.key, set: raidRow });
}

async function writeItem(
  tx: ITransaction,
  lootFile: ILootFile,
  itemId: number
): Promise<void> {
  const raw = lootFile.items[String(itemId)];

  if (raw === undefined) {
    throw ApiErrors.internal(`item ${itemId} missing from loot data`);
  }

  const item = flattenItem(itemId, raw);

  await tx
    .insert(schema.items)
    .values(item)
    .onConflictDoUpdate({ target: schema.items.id, set: item });
}

async function writeBossDrops(
  tx: ITransaction,
  lootFile: ILootFile,
  bossId: number,
  lootBoss: ILootBoss
): Promise<void> {
  await tx
    .delete(schema.bossDrops)
    .where(sql`${schema.bossDrops.bossId} = ${bossId}`);

  for (const itemId of lootBoss.items) {
    await writeItem(tx, lootFile, itemId);
    await tx
      .insert(schema.bossDrops)
      .values({ bossId, itemId })
      .onConflictDoNothing();
  }
}

async function writeBoss(
  tx: ITransaction,
  lootFile: ILootFile,
  raid: IRaidEntry,
  lootRaid: ILootRaid,
  boss: IRaidEntry["bosses"][number],
  index: number
): Promise<void> {
  const lootBoss = lootBossFor(lootRaid, boss, index);
  const position = index + 1;
  const row = {
    name: boss.name,
    aliases: boss.aliases,
    guide: boss.guide,
    note: boss.note,
    path: lootBoss.path,
    requires: boss.requires,
    needTanks: boss.needs.tanks,
    needHealers: boss.needs.healers,
    needDamage: boss.needs.damage,
  };
  const saved = requireFirst(
    await tx
      .insert(schema.bosses)
      .values({ raidKey: raid.key, position, ...row })
      .onConflictDoUpdate({
        target: [schema.bosses.raidKey, schema.bosses.position],
        set: row,
      })
      .returning({ id: schema.bosses.id }),
    "boss"
  );

  await writeBossDrops(tx, lootFile, saved.id, lootBoss);
}

/*
 * The raid's drops outside a boss's own list (what any boss can drop, the trash), rewritten from the loot file. An
 * item only seen in a raid stays until the loot file lists it for this raid; then the file's word replaces it.
 */
async function writeExtraDrops(
  tx: ITransaction,
  lootFile: ILootFile,
  lootRaid: ILootRaid
): Promise<void> {
  const fromFile = [
    ...lootRaid.bosses.flatMap((boss) => boss.items),
    ...lootRaid.otherDrops.flatMap((group) => group.items),
  ];

  await tx
    .delete(schema.raidExtraDrops)
    .where(
      and(
        eq(schema.raidExtraDrops.raidKey, lootRaid.key),
        fromFile.length === 0
          ? eq(schema.raidExtraDrops.seen, false)
          : or(
              eq(schema.raidExtraDrops.seen, false),
              inArray(schema.raidExtraDrops.itemId, fromFile)
            )
      )
    );

  for (const [position, group] of lootRaid.otherDrops.entries()) {
    for (const itemId of group.items) {
      await writeItem(tx, lootFile, itemId);
      await tx
        .insert(schema.raidExtraDrops)
        .values({
          raidKey: lootRaid.key,
          itemId,
          section: group.name,
          position,
        })
        .onConflictDoNothing();
    }
  }
}

/** Raids, their bosses and the loot each boss drops. Tokens and items are written as the loot file gives them. */
export async function writeRaids(
  tx: ITransaction,
  raids: IRaidEntry[],
  lootFile: ILootFile,
  log: ILog
): Promise<void> {
  for (const raid of raids) {
    const lootRaid = lootRaidFor(lootFile, raid);

    await writeRaid(tx, raid, lootRaid);

    for (const [index, boss] of raid.bosses.entries()) {
      await writeBoss(tx, lootFile, raid, lootRaid, boss, index);
    }

    await writeExtraDrops(tx, lootFile, lootRaid);

    log(`raid ${raid.key}: ${raid.bosses.length} bosses`);
  }
}
