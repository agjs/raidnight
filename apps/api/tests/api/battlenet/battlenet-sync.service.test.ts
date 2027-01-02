import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { refreshCharacterGear } from "../../../src/api/battlenet";
import { recheckGear } from "../../../src/api/raids/raids-gear.service";
import {
  type IBlizzardApi,
  type Region,
} from "../../../src/clients/blizzard/blizzard-client.types";
import { IntegrationError } from "../../../src/clients/http/integration-errors";
import {
  db,
  eq,
  inArray,
  like,
  migrateDatabase,
  schema,
} from "../../helpers/db";
import { requireFirst } from "../../../src/lib/collections/require";
import {
  runBlizzardRefresh,
  runBlizzardSweep,
} from "../../../src/queues/integration-sweeps";
import { must } from "../../helpers/must";

beforeAll(async () => {
  await migrateDatabase();
});

// Remove what this file wrote: the database persists between runs and other suites count rows.
afterAll(async () => {
  await db()
    .delete(schema.users)
    .where(like(schema.users.discordId, `blz-${tag}%`));
  await db()
    .delete(schema.items)
    .where(inArray(schema.items.id, [HEAD, LEGS]));
});

const tag = Math.random().toString(36).slice(2, 8);

const HEAD = 880_101;

const LEGS = 880_102;

async function seedItems() {
  await db()
    .insert(schema.items)
    .values([
      {
        id: HEAD,
        name: "Test Helm",
        quality: "epic",
        slot: "head",
        classes: [],
        stats: { stamina: 10 },
      },
      {
        id: LEGS,
        name: "Test Legs",
        quality: "rare",
        slot: "legs",
        classes: [],
        stats: { armor: 300 },
      },
    ])
    .onConflictDoNothing();
}

let seeded = 0;

async function seedCharacter(): Promise<string> {
  const n = ++seeded;
  const u = requireFirst(
    await db()
      .insert(schema.users)
      .values({ discordId: `blz-${tag}-${n}`, displayName: `Blz ${tag} ${n}` })
      .returning({ id: schema.users.id }),
    "u"
  );
  const c = requireFirst(
    await db()
      .insert(schema.characters)
      .values({
        userId: must(u, "u").id,
        firstName: `Blz${tag}${n}`,
        surname: "Tester",
        region: "eu",
        faction: "Alliance",
        class: "Warrior",
        mainRole: "tank",
        spec: "Protection",
      })
      .returning({ id: schema.characters.id }),
    "c"
  );

  return must(c, "c").id;
}

// A fake Blizzard client. A read that throws does so synchronously, which the sync code treats the same way.
function fakeApi(equipment: () => unknown): IBlizzardApi {
  return {
    equipment: (_r: Region, _f: string, _s: string) =>
      Promise.resolve(equipment()),
    professions: () => Promise.resolve({ primaries: [] }),
    completedQuests: () => Promise.resolve({}),
    specializations: () => Promise.resolve({}),
    media: () => Promise.resolve({}),
    itemMedia: () => Promise.resolve({}),
  };
}

const payload = (ids: [number, string, string][]) => ({
  equipped_items: ids.map(([id, type, name]) => ({
    item: { id },
    slot: { type },
    name,
    level: { value: 120 },
  })),
});

describe("Blizzard gear refresh", () => {
  test("a character Battle.net has no profile for is said to be that, not a silence", async () => {
    const characterId = await seedCharacter();
    const unknown = fakeApi(() => {
      throw new IntegrationError("not_found", "no such character");
    });

    expect(
      await recheckGear(characterId, unknown, Date.UTC(2026, 11, 30))
    ).toEqual({ status: "missing" });
  });

  test("manual gear reads keep the snapshot on error and wait a minute between attempts", async () => {
    const characterId = await seedCharacter();
    const now = Date.UTC(2026, 11, 30);
    const game = fakeApi(() => payload([[HEAD, "HEAD", "Test Helm"]]));
    const failing = fakeApi(() => {
      throw new IntegrationError("rate_limited", "busy");
    });

    expect(await recheckGear(characterId, null, now)).toEqual({
      status: "off",
    });
    expect(await recheckGear(characterId, game, now)).toEqual({
      status: "synced",
    });
    expect(await recheckGear(characterId, failing, now + 1_000)).toEqual({
      status: "synced",
    });
    expect(await recheckGear(characterId, failing, now + 61_000)).toEqual({
      status: "kept",
    });
    expect(await recheckGear(characterId, game, now + 62_000)).toEqual({
      status: "kept",
    });

    const [saved] = await db()
      .select()
      .from(schema.characterEquipment)
      .where(eq(schema.characterEquipment.characterId, characterId));

    expect(saved?.name).toBe("Test Helm");
    expect(saved?.syncedAt.getTime()).toBe(now);
  });

  test("writes every equipped id, matched ones into character_items, unknown ids kept unmatched", async () => {
    await seedItems();
    const characterId = await seedCharacter();
    const api = fakeApi(() =>
      payload([
        [HEAD, "HEAD", "Test Helm"],
        [999_999_001, "NECK", "Mystery Amulet"],
      ])
    );
    const res = await refreshCharacterGear(
      api,
      characterId,
      new Date("2026-12-23T10:00:00Z")
    );

    expect(res).toEqual({
      status: "synced",
      items: 2,
      matched: 1,
      unmatched: 1,
      skipped: 0,
    });

    const equipment = await db()
      .select()
      .from(schema.characterEquipment)
      .where(eq(schema.characterEquipment.characterId, characterId));

    expect(
      equipment
        .map((e) => [e.slot, e.matched])
        .toSorted((left, right) =>
          String(left[0]).localeCompare(String(right[0]))
        )
    ).toEqual([
      ["head", true],
      ["neck", false],
    ]);
    const items = await db()
      .select({
        characterId: schema.characterItems.characterId,
        slot: schema.characterItems.slot,
        itemId: schema.characterItems.itemId,
      })
      .from(schema.characterItems)
      .where(eq(schema.characterItems.characterId, characterId));

    expect(items).toEqual([{ characterId, slot: "head", itemId: HEAD }]);

    const [sync] = await db()
      .select()
      .from(schema.characterSync)
      .where(eq(schema.characterSync.characterId, characterId));

    expect(sync?.lastError).toBeNull();
    expect(sync?.syncedAt?.toISOString()).toBe("2026-12-23T10:00:00.000Z");
  });

  test("a second refresh replaces the rows; gear that is no longer worn goes away", async () => {
    const characterId = await seedCharacter();

    await refreshCharacterGear(
      fakeApi(() =>
        payload([
          [HEAD, "HEAD", "Test Helm"],
          [LEGS, "LEGS", "Test Legs"],
        ])
      ),
      characterId
    );
    await refreshCharacterGear(
      fakeApi(() => payload([[LEGS, "LEGS", "Test Legs"]])),
      characterId
    );
    const items = await db()
      .select()
      .from(schema.characterItems)
      .where(eq(schema.characterItems.characterId, characterId));

    expect(items.map((i) => i.slot)).toEqual(["legs"]);
  });

  test("a failed read records the error and keeps the rows it had", async () => {
    const characterId = await seedCharacter();

    await refreshCharacterGear(
      fakeApi(() => payload([[HEAD, "HEAD", "Test Helm"]])),
      characterId
    );
    const res = await refreshCharacterGear(
      fakeApi(() => {
        throw new IntegrationError(
          "rate_limited",
          "Blizzard equipment: rate limited"
        );
      }),
      characterId
    );

    expect(res).toMatchObject({ status: "error", kind: "rate_limited" });
    const items = await db()
      .select()
      .from(schema.characterItems)
      .where(eq(schema.characterItems.characterId, characterId));

    expect(items.length).toBe(1);
    const [sync] = await db()
      .select()
      .from(schema.characterSync)
      .where(eq(schema.characterSync.characterId, characterId));

    expect(sync?.lastError).toContain("rate limited");
    expect(sync?.lastErrorAt).not.toBeNull();
  });

  test("a character the API does not know (under level 10, say) is reported, not thrown", async () => {
    const characterId = await seedCharacter();
    const res = await refreshCharacterGear(
      fakeApi(() => {
        throw new IntegrationError("not_found", "x: not found");
      }),
      characterId
    );

    expect(res).toMatchObject({ status: "error", kind: "not_found" });

    if (res.status === "error") {
      expect(res.message).toContain("level 10");
    }
  });

  test("a character id that does not exist is 'missing'", async () => {
    expect(
      await refreshCharacterGear(
        fakeApi(() => ({})),
        "00000000-0000-4000-8000-000000000000"
      )
    ).toEqual({ status: "missing" });
  });

  test("with no keys the job does nothing: no API, no writes", async () => {
    const characterId = await seedCharacter();

    expect(await runBlizzardRefresh(characterId, { blizzard: null })).toEqual({
      status: "off",
    });
    expect(await runBlizzardSweep({ blizzard: null })).toBe(0);
    const rows = await db()
      .select()
      .from(schema.characterSync)
      .where(eq(schema.characterSync.characterId, characterId));

    expect(rows).toEqual([]);
  });
});
