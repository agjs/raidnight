import { beforeAll, describe, expect, test } from "bun:test";
import { treaty } from "@elysiajs/eden";
import {
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { app } from "../../../src/config/app";
import { requireAt } from "../../../src/lib/collections/require";
import { must } from "../../helpers/must";

const api = treaty(app);

/** The status an Eden call answered with, for the refusals a test checks. */
async function statusOf(call: Promise<{ status: number }>): Promise<number> {
  const response = await call;

  return response.status;
}

function signedInAs(token: string) {
  return { headers: { cookie: `rp_session=${token}` } };
}

async function tokenFor(name: string): Promise<string> {
  const [row] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));
  const res = await app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: must(row, "row").id }),
    })
  );

  return requireAt(
    must(
      /rp_session=([^;]+)/.exec(res.headers.get("set-cookie") ?? ""),
      "the session cookie"
    ),
    1,
    "the session id"
  );
}

/** The id of a raid on the calendar, by its raid key and status. */
async function raidIdOf(
  token: string,
  key: string,
  status: string
): Promise<string> {
  const { data } = await api.api.calendar.get(signedInAs(token));

  return must(
    data?.find((raid) => raid.key === key && raid.status === status),
    `the ${key} raid`
  ).raidId;
}

let quill: string, barrow: string;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
  barrow = await raidIdOf(quill, "barrow-deeps", "confirmed");
});

describe("loot and soft reserves", () => {
  test("loot: every item comes with usability, score and best-in-slot figures", async () => {
    const r = await api.api.raids({ id: barrow }).loot.get(signedInAs(quill));

    expect(r.status).toBe(200);
    expect(r.data?.items.length).toBeGreaterThan(0);
    expect(r.data?.bestInSlot.total).toBeGreaterThan(0);
    expect(r.data?.bestInSlot.inRaid).toBeGreaterThanOrEqual(0);
    const cannot = r.data?.items.find((i) => !i.canUse);

    if (cannot) {
      expect(cannot.bestInSlot).toBe(false);
    }

    expect(r.data?.items.every((i) => typeof i.score === "number")).toBe(true);
  });

  test("only a signed-in member can recheck their gear for an existing raid", async () => {
    const check = api.api.raids({ id: barrow }).gear.check;

    expect(await statusOf(check.post())).toBe(401);
    expect(
      await statusOf(
        api.api
          .raids({ id: "00000000-0000-4000-8000-000000000000" })
          .gear.check.post(undefined, signedInAs(quill))
      )
    ).toBe(404);
    const response = await check.post(undefined, signedInAs(quill));

    expect(response.data).toEqual({ status: "off" });
  });

  test("soft reserves: up to the limit, refused beyond it, and removable", async () => {
    const lootList = await api.api
      .raids({ id: barrow })
      .loot.get(signedInAs(quill));
    const loot = lootList.data?.items.filter((i) => i.canUse) ?? [];

    expect(loot.length).toBeGreaterThanOrEqual(3);
    const [a, b, c] = loot;

    expect(
      await statusOf(
        api.api
          .raids({ id: barrow })
          .reserves.post({ itemId: must(a, "a").id }, signedInAs(quill))
      )
    ).toBe(200);
    expect(
      await statusOf(
        api.api
          .raids({ id: barrow })
          .reserves.post({ itemId: must(b, "b").id }, signedInAs(quill))
      )
    ).toBe(200);
    const over = await api.api
      .raids({ id: barrow })
      .reserves.post({ itemId: must(c, "c").id }, signedInAs(quill));

    expect(over.status).toBe(409);
    expect(JSON.stringify(over.error?.value)).toContain("limit");
    expect(
      await statusOf(
        api.api
          .raids({ id: barrow })
          .reserves({ itemId: must(a, "a").id })
          .delete(undefined, signedInAs(quill))
      )
    ).toBe(200);
  });

  test("an item that does not drop in this raid is refused", async () => {
    const r = await api.api
      .raids({ id: barrow })
      .reserves.post({ itemId: 999999 }, signedInAs(quill));

    expect(r.status).toBe(404);
  });
});

describe("every drop is loot: what is not gear, and the trash", () => {
  const SHARD = 277172;
  const TRASH_PLANS = 279308;
  const BACKPACK = 17966;
  const HORDE_HEAD = 18422;
  const ALLIANCE_HEAD = 18423;

  async function lootOf(raidId: string) {
    const loot = await api.api
      .raids({ id: raidId })
      .loot.get(signedInAs(quill));

    return must(loot.data, "the loot").items;
  }

  async function clearPicks(): Promise<void> {
    await db()
      .delete(schema.softReserves)
      .where(eq(schema.softReserves.raidId, barrow));
  }

  test("a quest item stands with its boss, usable by all and never a suggestion", async () => {
    const items = await lootOf(barrow);
    const shard = must(
      items.find((item) => item.id === SHARD),
      "the shard"
    );

    expect(shard).toMatchObject({
      name: "Corrupted Chillhowl Shard",
      slot: "quest",
      category: "other",
      bossName: "Chillhowl",
      bossPosition: 1,
      fromBoss: true,
      seen: false,
      canUse: true,
      best: false,
      bestInSlot: false,
      score: 0,
      stats: {},
    });
  });

  test("the trash is the last section, after every boss", async () => {
    const items = await lootOf(barrow);
    const trash = items.filter((item) => !item.fromBoss);
    const lastBoss = Math.max(
      ...items.filter((item) => item.fromBoss).map((item) => item.bossPosition)
    );

    expect(trash.length).toBeGreaterThanOrEqual(8);
    expect(new Set(trash.map((item) => item.bossName))).toEqual(
      new Set(["Trash"])
    );
    expect(trash.every((item) => item.bossPosition === lastBoss + 1)).toBe(
      true
    );
    expect(trash.map((item) => item.name)).toContain("Barrow Bastion");
    expect(trash.map((item) => item.name)).toContain("Plans: Ironwood Blade");
  });

  test("a quest item and a trash drop are reserved and given back like any item", async () => {
    await clearPicks();
    const first = await api.api
      .raids({ id: barrow })
      .reserves.post({ itemId: SHARD }, signedInAs(quill));
    const second = await api.api
      .raids({ id: barrow })
      .reserves.post({ itemId: TRASH_PLANS }, signedInAs(quill));

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(second.data?.picks).toEqual([SHARD, TRASH_PLANS]);
    const after = await lootOf(barrow);
    const mine = after.filter((item) => item.reservedByMe);

    expect(new Set(mine.map((item) => item.id))).toEqual(
      new Set([SHARD, TRASH_PLANS])
    );
    expect(
      await statusOf(
        api.api
          .raids({ id: barrow })
          .reserves({ itemId: TRASH_PLANS })
          .delete(undefined, signedInAs(quill))
      )
    ).toBe(200);
    await clearPicks();
  });

  test("Onyxia's head and backpack are hers, and a character sees only its own side's head", async () => {
    const onyxia = await raidIdOf(quill, "onyxias-lair", "confirmed");
    const items = await lootOf(onyxia);
    const heads = items.filter((item) => item.name === "Head of Onyxia");

    expect(heads.map((item) => item.id)).toEqual([HORDE_HEAD]);
    expect(must(heads.at(0), "the head")).toMatchObject({
      slot: "quest",
      bossName: "Onyxia",
      canUse: true,
    });
    expect(
      must(
        items.find((item) => item.id === BACKPACK),
        "the backpack"
      )
    ).toMatchObject({ slot: "bag", type: "18 slot", quality: "uncommon" });
    expect(
      await statusOf(
        api.api
          .raids({ id: onyxia })
          .reserves.post({ itemId: ALLIANCE_HEAD }, signedInAs(quill))
      )
    ).toBe(404);
    expect(
      await statusOf(
        api.api
          .raids({ id: onyxia })
          .reserves.post({ itemId: HORDE_HEAD }, signedInAs(quill))
      )
    ).toBe(200);
    expect(
      await statusOf(
        api.api
          .raids({ id: onyxia })
          .reserves({ itemId: HORDE_HEAD })
          .delete(undefined, signedInAs(quill))
      )
    ).toBe(200);
  });
});
