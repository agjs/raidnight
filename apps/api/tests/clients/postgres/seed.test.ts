import { beforeAll, describe, expect, test } from "bun:test";
import {
  and,
  db,
  eq,
  migrateDatabase,
  readLootFile,
  schema,
  seedGameData,
} from "../../helpers/db";
import { must } from "../../helpers/must";

const BARROW = "barrow-deeps";
const BACKPACK = 17966;
const HORDE_HEAD = 18422;
const IRONWOOD_PLANS = 279308;
const BARROW_BASTION = 278992;
const NEXUS_CRYSTAL = 20725;
// an item of another raid: Barrow Deeps does not list it
const ONYXIA_TRINKET = 17064;

async function extraDropsOf(raidKey: string) {
  return db()
    .select()
    .from(schema.raidExtraDrops)
    .where(eq(schema.raidExtraDrops.raidKey, raidKey));
}

async function itemOf(id: number) {
  const rows = await db()
    .select()
    .from(schema.items)
    .where(eq(schema.items.id, id));

  return must(rows.at(0), `item ${id}`);
}

beforeAll(async () => {
  await migrateDatabase();
  // what another file's reports left behind
  await db()
    .delete(schema.raidExtraDrops)
    .where(eq(schema.raidExtraDrops.seen, true));
  await seedGameData(() => undefined);
});

describe("the loot file as the server reads it", () => {
  const file = readLootFile();

  test("every raid has its groups outside the bosses, trash last", () => {
    const barrow = must(
      file.raids.find((raid) => raid.key === BARROW),
      "Barrow Deeps"
    );
    const hyjal = must(
      file.raids.find((raid) => raid.key === "hyjal-summit"),
      "Hyjal Summit"
    );

    expect(barrow.otherDrops.map((group) => group.name)).toEqual(["Trash"]);
    expect(hyjal.otherDrops.map((group) => group.name)).toEqual([
      "Any boss",
      "Trash",
    ]);
    expect(must(barrow.otherDrops.at(0), "trash").items).toContain(
      IRONWOOD_PLANS
    );
  });

  test("it names what a report may call loot that no boss drops", () => {
    expect(file.notLoot).toContain(NEXUS_CRYSTAL);
  });
});

describe("the game data in the database", () => {
  test("what is not gear is an item like any other, with its kind as the slot", async () => {
    const backpack = await itemOf(BACKPACK);

    expect(backpack).toMatchObject({
      name: "Onyxia Hide Backpack",
      slot: "bag",
      type: "18 slot",
      quality: "uncommon",
      faction: null,
    });
    expect(backpack.classes).toHaveLength(9);
    const head = await itemOf(HORDE_HEAD);

    expect(head.faction).toBe("horde");
    expect(await itemOf(IRONWOOD_PLANS)).toMatchObject({
      slot: "recipe",
      stats: {},
    });
  });

  test("the trash and what any boss drops are rows of the raid, in the file's order", async () => {
    const barrow = await extraDropsOf(BARROW);
    const hyjal = await extraDropsOf("hyjal-summit");

    expect(barrow.map((row) => row.section)).toEqual(
      Array.from({ length: barrow.length }, () => "Trash")
    );
    expect(barrow.map((row) => row.itemId)).toContain(BARROW_BASTION);
    expect(barrow.every((row) => !row.seen && row.bossId === null)).toBe(true);
    expect(new Map(hyjal.map((row) => [row.section, row.position]))).toEqual(
      new Map([
        ["Any boss", 0],
        ["Trash", 1],
      ])
    );
    expect(await extraDropsOf("onyxias-lair")).toHaveLength(0);
  });

  test("loading again keeps an item seen in a raid, and drops it once the file lists it for that raid", async () => {
    await db()
      .insert(schema.raidExtraDrops)
      .values([
        {
          raidKey: BARROW,
          itemId: ONYXIA_TRINKET,
          seen: true,
          timesSeen: 2,
        },
        { raidKey: "onyxias-lair", itemId: BACKPACK, seen: true, timesSeen: 1 },
      ]);
    const rowsBefore = await extraDropsOf(BARROW);
    const before = rowsBefore.length;

    await seedGameData(() => undefined);
    const barrow = await extraDropsOf(BARROW);

    expect(barrow).toHaveLength(before);
    expect(barrow.find((row) => row.itemId === ONYXIA_TRINKET)).toMatchObject({
      seen: true,
      timesSeen: 2,
    });
    expect(await extraDropsOf("onyxias-lair")).toHaveLength(0);
    await db()
      .delete(schema.raidExtraDrops)
      .where(
        and(
          eq(schema.raidExtraDrops.raidKey, BARROW),
          eq(schema.raidExtraDrops.seen, true)
        )
      );
  });
});
