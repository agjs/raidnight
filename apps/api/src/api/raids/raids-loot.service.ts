import { and, eq } from "drizzle-orm";
import { holdsOf } from "../holds";
import { salesOf } from "../sales";
import {
  type BisEntryRow,
  type ICharacterRow,
  type RaidRow,
} from "./raids-detail.types";
import { raidDetail } from "./raids-detail.service";
import { characterRows } from "./raids-availability.service";
import { picksOf } from "./raids-picks.service";
import { SEEN_SECTION } from "./raids-loot.constants";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { categoryOf, bisSummary, surveyLoot } from "../../lib/loot/loot";
import { type ILootRow, type IWorn } from "../../lib/loot/loot.types";
import { withTimes } from "../../lib/reserves/reserves";
import { type Member } from "../../middleware/viewer.types";

// An item can drop from more than one boss: it is listed once, at its first boss.
function firstOfEachItem<T extends { id: number }>(rows: T[]): T[] {
  return rows.filter(
    (row, index) => rows.findIndex((other) => other.id === row.id) === index
  );
}

// What the loot screens read of an item.
function itemColumns() {
  return {
    id: schema.items.id,
    name: schema.items.name,
    quality: schema.items.quality,
    slot: schema.items.slot,
    type: schema.items.type,
    ilvl: schema.items.ilvl,
    classes: schema.items.classes,
    onlyClasses: schema.items.onlyClasses,
    bind: schema.items.bind,
    setName: schema.items.setName,
    level: schema.items.level,
    uniqueEquipped: schema.items.uniqueEquipped,
    link: schema.items.link,
    icon: schema.items.icon,
    faction: schema.items.faction,
    stats: schema.items.stats,
  };
}

// What each boss drops, by the loot data.
async function bossItems(raidKey: string) {
  const rows = await db()
    .select({
      ...itemColumns(),
      bossId: schema.bosses.id,
      bossName: schema.bosses.name,
      bossPosition: schema.bosses.position,
    })
    .from(schema.bossDrops)
    .innerJoin(schema.items, eq(schema.items.id, schema.bossDrops.itemId))
    .innerJoin(schema.bosses, eq(schema.bosses.id, schema.bossDrops.bossId))
    .where(eq(schema.bosses.raidKey, raidKey))
    .orderBy(schema.bosses.position, schema.items.id);

  return rows.map((row) => ({ ...row, fromBoss: true, seen: false }));
}

/*
 * What drops outside a boss's own list: the groups of the loot data (any boss, the trash) and the items a raid's
 * report recorded. A seen item stands with the boss it came from; a group is listed after the last boss.
 */
async function extraItems(raidKey: string) {
  const bosses = await db()
    .select({ id: schema.bosses.id })
    .from(schema.bosses)
    .where(eq(schema.bosses.raidKey, raidKey));
  const rows = await db()
    .select({
      ...itemColumns(),
      section: schema.raidExtraDrops.section,
      position: schema.raidExtraDrops.position,
      seen: schema.raidExtraDrops.seen,
      bossId: schema.bosses.id,
      bossName: schema.bosses.name,
      bossPosition: schema.bosses.position,
    })
    .from(schema.raidExtraDrops)
    .innerJoin(schema.items, eq(schema.items.id, schema.raidExtraDrops.itemId))
    .leftJoin(schema.bosses, eq(schema.bosses.id, schema.raidExtraDrops.bossId))
    .where(eq(schema.raidExtraDrops.raidKey, raidKey))
    .orderBy(schema.raidExtraDrops.position, schema.items.id);

  return rows.map(({ section, position, ...row }) => ({
    ...row,
    bossName: row.bossName ?? (section === "" ? SEEN_SECTION : section),
    bossPosition: row.bossPosition ?? bosses.length + 1 + position,
    fromBoss: row.bossId !== null,
  }));
}

/**
 * Every item that drops in the raid: each boss's own, then what any boss or the trash drops, each listed once.
 * What only bosses in `down` drop is left out.
 */
export async function raidItems(raidKey: string, down: readonly number[] = []) {
  const fromBosses = await bossItems(raidKey);
  const extras = await extraItems(raidKey);

  return firstOfEachItem(
    [...fromBosses, ...extras]
      .filter((item) => !item.fromBoss || !down.includes(item.bossPosition))
      .toSorted((left, right) => left.bossPosition - right.bossPosition)
  );
}

/** The items that can still drop on a raid's night: not those of bosses killed on an earlier one. */
export async function itemsLeftIn(
  raid: Pick<RaidRow, "raidKey" | "bossesDown">
) {
  return raidItems(raid.raidKey, raid.bossesDown);
}

// Each side has its own copy of some items (the Head of Onyxia): a character is shown and may reserve its side's.
export function forFaction<T extends { faction: string | null }>(
  items: T[],
  faction: string
): T[] {
  return items.filter(
    (item) => item.faction === null || item.faction === faction.toLowerCase()
  );
}

async function reservedByNames(
  raidId: string,
  charId: string | null,
  chars: ICharacterRow[]
) {
  const picks = await db()
    .select()
    .from(schema.softReserves)
    .where(eq(schema.softReserves.raidId, raidId));
  const names = new Map(chars.map((char) => [char.id, char.firstName]));
  const out = new Map<number, string[]>();

  for (const pick of picks) {
    if (pick.characterId === charId) {
      continue;
    }

    out.set(pick.itemId, [
      ...(out.get(pick.itemId) ?? []),
      withTimes(names.get(pick.characterId) ?? "a player", pick.times),
    ]);
  }

  return out;
}

async function bisListOf(char: ICharacterRow): Promise<BisEntryRow[]> {
  return db()
    .select()
    .from(schema.bisEntries)
    .where(
      and(
        eq(schema.bisEntries.class, char.cls.toLowerCase()),
        eq(schema.bisEntries.spec, char.spec)
      )
    );
}

// What the character has on, when the game has told us, plus a tier token whose piece is already worn.
async function wornOf(
  char: ICharacterRow,
  bisList: BisEntryRow[]
): Promise<{ worn: IWorn[]; gearReadAt: string | null }> {
  const gear = await db()
    .select({
      slot: schema.characterEquipment.slot,
      itemId: schema.characterEquipment.blizzardItemId,
      syncedAt: schema.characterEquipment.syncedAt,
      catalogue: schema.items.stats,
      stats: schema.characterEquipment.stats,
      name: schema.characterEquipment.name,
    })
    .from(schema.characterEquipment)
    .leftJoin(
      schema.items,
      eq(schema.items.id, schema.characterEquipment.blizzardItemId)
    )
    .where(eq(schema.characterEquipment.characterId, char.id));
  const wornNames = new Set(gear.map((gearRow) => gearRow.name.toLowerCase()));
  const tokens = bisList
    .filter(
      (bisEntry) =>
        bisEntry.itemId !== null && wornNames.has(bisEntry.name.toLowerCase())
    )
    .map((bisEntry) => ({
      slot: "token",
      itemId: bisEntry.itemId,
      stats: null,
      name: bisEntry.name,
    }));

  // Where both pieces are in our Forever catalogue, compare like with like, including any written effects.
  const equipped = gear.map(({ slot, itemId, name, stats, catalogue }) => ({
    slot,
    itemId,
    name,
    stats: catalogue && Object.keys(catalogue).length > 0 ? catalogue : stats,
  }));

  return {
    worn: [...equipped, ...tokens],
    gearReadAt: gear[0]?.syncedAt.toISOString() ?? null,
  };
}

function lootRowsOf(
  items: Awaited<ReturnType<typeof raidItems>>,
  char: ICharacterRow,
  weights: Record<string, number>,
  bisList: BisEntryRow[],
  worn: IWorn[]
): ILootRow[] {
  return surveyLoot(items, {
    class: char.cls,
    weights,
    bestInSlot: new Set(
      bisList.flatMap((bisEntry) =>
        bisEntry.itemId === null ? [] : [bisEntry.itemId]
      )
    ),
    worn,
    becomes: new Map(
      bisList.flatMap((bisEntry) =>
        bisEntry.itemId === null
          ? []
          : [[bisEntry.itemId, bisEntry.name] as const]
      )
    ),
  });
}

/** The loot of one raid for one character: what they can use, what they reserved, and what is held or for sale. */
export async function raidLootFor(
  member: Member,
  char: ICharacterRow,
  raid: RaidRow
) {
  const { def } = await raidDetail(raid);
  const [weights] = await db()
    .select()
    .from(schema.statWeights)
    .where(
      and(
        eq(schema.statWeights.class, char.cls.toLowerCase()),
        eq(schema.statWeights.spec, char.spec)
      )
    );
  const bisList = await bisListOf(char);
  const items = forFaction(await itemsLeftIn(raid), char.faction);
  const { worn, gearReadAt } = await wornOf(char, bisList);
  const rows = lootRowsOf(items, char, weights?.weights ?? {}, bisList, worn);
  const byId = new Map(rows.map((entryRow) => [entryRow.itemId, entryRow]));
  const chars = await characterRows(member.communityId);
  const reservedBy = await reservedByNames(raid.id, char.id, chars);
  const holds = await holdsOf(raid.id);
  const sales = await salesOf(raid, char.userId);
  const holdBy = new Map(holds.map((holdRow) => [holdRow.itemId, holdRow]));
  const saleBy = new Map(sales.map((entry) => [entry.itemId, entry]));
  const picks = await picksOf(raid.id, char.id);
  const mine = new Set(picks);
  const out = items.flatMap((item) => {
    const row = byId.get(item.id);

    if (!row) {
      return [];
    }

    const hold = holdBy.get(item.id);

    return [
      {
        id: item.id,
        name: item.name,
        quality: item.quality,
        slot: item.slot,
        type: item.type,
        ilvl: item.ilvl,
        classes: item.classes,
        onlyClasses: item.onlyClasses,
        bind: item.bind,
        setName: item.setName,
        level: item.level,
        uniqueEquipped: item.uniqueEquipped,
        link: item.link,
        icon: item.icon,
        stats: item.stats,
        bossPosition: item.bossPosition,
        bossName: item.bossName,
        fromBoss: item.fromBoss,
        seen: item.seen,
        category: categoryOf(item.slot),
        canUse: row.canUse,
        score: row.score,
        upgrade: row.upgrade,
        tag: row.tag,
        best: row.best,
        bestInSlot: row.bestInSlot,
        wearing: row.wearing,
        reservedBy: reservedBy.get(item.id) ?? [],
        reservedByMe: mine.has(item.id),
        hold: hold
          ? {
              characterId: hold.characterId,
              heldFor: hold.heldFor,
              reason: hold.reason,
              setBy: hold.setBy,
            }
          : null,
        sale: saleBy.get(item.id) ?? null,
      },
    ];
  });

  return {
    spec: char.spec,
    cls: char.cls,
    bestInSlot: {
      total: bisList.length,
      inRaid: bisSummary(bisList, new Set(items.map((itemRow) => itemRow.id)))
        .inRaid,
    },
    gearReadAt,
    wornKnown: worn.some(
      ({ stats }) => stats !== null && Object.keys(stats).length > 0
    ),
    reserveLimit: raid.reserveLimit,
    reservePerItem: raid.reservePerItem,
    picks,
    raidName: def.name,
    items: out,
  };
}
