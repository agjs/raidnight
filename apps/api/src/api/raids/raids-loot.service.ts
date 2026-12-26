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
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { categoryOf, bisSummary, surveyLoot } from "../../lib/loot/loot";
import { type ILootRow, type IWorn } from "../../lib/loot/loot.types";
import { type Member } from "../../middleware/viewer.types";

// An item can drop from more than one boss: it is listed once, at its first boss.
function firstOfEachItem<T extends { id: number }>(rows: T[]): T[] {
  return rows.filter(
    (row, index) => rows.findIndex((other) => other.id === row.id) === index
  );
}

export async function raidItems(raidKey: string) {
  const rows = await db()
    .select({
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
      stats: schema.items.stats,
      bossId: schema.bosses.id,
      bossName: schema.bosses.name,
      bossPosition: schema.bosses.position,
    })
    .from(schema.bossDrops)
    .innerJoin(schema.items, eq(schema.items.id, schema.bossDrops.itemId))
    .innerJoin(schema.bosses, eq(schema.bosses.id, schema.bossDrops.bossId))
    .where(eq(schema.bosses.raidKey, raidKey))
    .orderBy(schema.bosses.position, schema.items.id);

  return firstOfEachItem(rows);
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
      names.get(pick.characterId) ?? "a player",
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
): Promise<IWorn[]> {
  const gear = await db()
    .select({
      slot: schema.characterEquipment.slot,
      itemId: schema.characterEquipment.itemId,
      stats: schema.characterEquipment.stats,
      name: schema.characterEquipment.name,
    })
    .from(schema.characterEquipment)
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

  return [...gear, ...tokens];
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
  const items = await raidItems(raid.raidKey);
  const worn = await wornOf(char, bisList);
  const rows = lootRowsOf(items, char, weights?.weights ?? {}, bisList, worn);
  const byId = new Map(rows.map((entryRow) => [entryRow.itemId, entryRow]));
  const chars = await characterRows(member.communityId);
  const reservedBy = await reservedByNames(raid.id, char.id, chars);
  const holds = await holdsOf(raid.id);
  const sales = await salesOf(raid, char.userId);
  const holdBy = new Map(holds.map((holdRow) => [holdRow.itemId, holdRow]));
  const saleBy = new Map(sales.map((entry) => [entry.itemId, entry]));
  const mine = new Set(await picksOf(raid.id, char.id));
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
        category: categoryOf(item.slot),
        canUse: row.canUse,
        score: row.score,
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
    wornKnown: worn.some((wornRow) => wornRow.stats !== null),
    reserveLimit: raid.reserveLimit,
    picks: [...mine],
    raidName: def.name,
    items: out,
  };
}
