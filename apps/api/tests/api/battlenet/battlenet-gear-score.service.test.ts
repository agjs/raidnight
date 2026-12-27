import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import {
  recomputeGearScores,
  refreshCharacterGear,
  storeGearScore,
} from "../../../src/api/battlenet";
import { type IBlizzardApi } from "../../../src/clients/blizzard/blizzard-client.types";
import { IntegrationError } from "../../../src/clients/http/integration-errors";
import { requireFirst } from "../../../src/lib/collections/require";
import { db, eq, like, migrateDatabase, schema } from "../../helpers/db";

beforeAll(async () => {
  await migrateDatabase();
});

// Remove what this file wrote: the database persists between runs and other suites count rows.
afterAll(async () => {
  await db()
    .delete(schema.users)
    .where(like(schema.users.discordId, `gs-${tag}%`));
  await db().delete(schema.items).where(eq(schema.items.id, OWN_ITEM));
});

const tag = Math.random().toString(36).slice(2, 8);

const OWN_ITEM = 880_201;

let seeded = 0;

async function seedCharacter(
  cls: string,
  gearScore: number | null = null
): Promise<string> {
  const n = ++seeded;
  const user = requireFirst(
    await db()
      .insert(schema.users)
      .values({ discordId: `gs-${tag}-${n}`, displayName: `Gs ${tag} ${n}` })
      .returning({ id: schema.users.id }),
    "the user"
  );
  const character = requireFirst(
    await db()
      .insert(schema.characters)
      .values({
        userId: user.id,
        firstName: `Gs${tag}${n}`,
        surname: "Tester",
        region: "eu",
        faction: "Alliance",
        class: cls,
        mainRole: "melee",
        spec: "Any",
        gearScore,
      })
      .returning({ id: schema.characters.id }),
    "the character"
  );

  return character.id;
}

interface IWorn {
  slot: string;
  itemLevel: number | null;
  quality: string | null;
  twoHand?: boolean;
  itemId?: number;
}

async function wear(characterId: string, worn: IWorn[]): Promise<void> {
  await db()
    .insert(schema.characterEquipment)
    .values(
      worn.map((piece, index) => ({
        characterId,
        slot: piece.slot,
        blizzardItemId: 990_000 + index,
        name: `Item ${index}`,
        itemLevel: piece.itemLevel,
        itemId: piece.itemId ?? null,
        matched: piece.itemId !== undefined,
        quality: piece.quality,
        tooltip:
          piece.twoHand === true
            ? [{ kind: "split" as const, left: "Two-Hand", right: "Axe" }]
            : [{ kind: "split" as const, left: "Head", right: "Plate" }],
      }))
    );
}

async function storedScoreOf(characterId: string): Promise<number | null> {
  const row = requireFirst(
    await db()
      .select({ gearScore: schema.characters.gearScore })
      .from(schema.characters)
      .where(eq(schema.characters.id, characterId)),
    "the character"
  );

  return row.gearScore;
}

describe("the stored gear score", () => {
  test("is the addons' number for what the character wears, whatever its spec", async () => {
    const characterId = await seedCharacter("Warrior", 2040);

    await wear(characterId, [
      { slot: "head", itemLevel: 76, quality: "Epic" },
      { slot: "neck", itemLevel: 60, quality: "Rare" },
      { slot: "main_hand", itemLevel: 76, quality: "Epic", twoHand: true },
    ]);

    // head 86, neck floor(61.28 x 0.5625) = 34, two-hand 173
    expect(await storeGearScore(characterId)).toBe(293);
    expect(await storedScoreOf(characterId)).toBe(293);
  });

  test("a hunter's weapons are counted the hunter's way", async () => {
    const characterId = await seedCharacter("Hunter");

    await wear(characterId, [
      { slot: "main_hand", itemLevel: 76, quality: "Epic" },
      { slot: "ranged", itemLevel: 76, quality: "Epic" },
    ]);

    expect(await storeGearScore(characterId)).toBe(170);
  });

  test("an item level the game did not give is taken from our own item table", async () => {
    await db()
      .insert(schema.items)
      .values({
        id: OWN_ITEM,
        name: "Own Helm",
        quality: "epic",
        slot: "head",
        classes: [],
        stats: {},
        ilvl: 76,
      })
      .onConflictDoNothing();
    const characterId = await seedCharacter("Mage");

    await wear(characterId, [
      { slot: "head", itemLevel: null, quality: "Epic", itemId: OWN_ITEM },
    ]);

    expect(await storeGearScore(characterId)).toBe(86);
  });

  test("no worn gear read: nothing is stored and the score stands", async () => {
    const characterId = await seedCharacter("Mage", 512);

    expect(await storeGearScore(characterId)).toBeNull();
    expect(await storedScoreOf(characterId)).toBe(512);
  });

  test("gear read but no item level known: the old score is cleared", async () => {
    const characterId = await seedCharacter("Mage", 2040);

    await wear(characterId, [
      { slot: "head", itemLevel: null, quality: "Epic" },
    ]);

    expect(await storeGearScore(characterId)).toBeNull();
    expect(await storedScoreOf(characterId)).toBeNull();
  });

  test("a character that does not exist stores nothing", async () => {
    expect(
      await storeGearScore("00000000-0000-4000-8000-000000000000")
    ).toBeNull();
  });

  test("the recompute replaces the score of every character whose gear we hold", async () => {
    const first = await seedCharacter("Druid", 270);
    const second = await seedCharacter("Hunter", 2040);
    const bare = await seedCharacter("Priest", 333);

    await wear(first, [{ slot: "head", itemLevel: 76, quality: "Epic" }]);
    await wear(second, [{ slot: "head", itemLevel: 76, quality: "Epic" }]);

    expect(await recomputeGearScores()).toBeGreaterThanOrEqual(2);
    expect(await storedScoreOf(first)).toBe(86);
    expect(await storedScoreOf(second)).toBe(86);
    expect(await storedScoreOf(bare)).toBe(333);
  });
});

function fakeApi(item: (itemId: number) => unknown): IBlizzardApi {
  return {
    equipment: () =>
      Promise.resolve({
        equipped_items: [
          {
            item: { id: 990_101 },
            slot: { type: "HEAD" },
            name: "Level Helm",
            quality: { name: "Epic" },
          },
        ],
      }),
    professions: () => Promise.resolve({ primaries: [] }),
    specializations: () => Promise.resolve({}),
    media: () => Promise.resolve({}),
    itemMedia: () => Promise.resolve({}),
    item: (_region, itemId) => Promise.resolve(item(itemId)),
  };
}

async function wornLevelsOf(characterId: string): Promise<(number | null)[]> {
  const rows = await db()
    .select({ itemLevel: schema.characterEquipment.itemLevel })
    .from(schema.characterEquipment)
    .where(eq(schema.characterEquipment.characterId, characterId));

  return rows.map((row) => row.itemLevel);
}

describe("item levels at the gear refresh", () => {
  test("the profile gives none: it is read from the item, then reused without asking again", async () => {
    const asked: number[] = [];
    const first = await seedCharacter("Warrior");
    const second = await seedCharacter("Warrior");
    const api = fakeApi((itemId) => {
      asked.push(itemId);

      return { id: itemId, level: 76 };
    });

    await refreshCharacterGear(api, first);
    expect(await wornLevelsOf(first)).toEqual([76]);
    expect(await storeGearScore(first)).toBe(86);

    await refreshCharacterGear(api, second);
    await refreshCharacterGear(api, first);
    expect(await wornLevelsOf(second)).toEqual([76]);
    expect(await wornLevelsOf(first)).toEqual([76]);
    expect(asked).toEqual([990_101]);
  });

  test("an item that cannot be read leaves the level empty and the refresh still succeeds", async () => {
    const characterId = await seedCharacter("Warrior");

    // every level stored for this item id is removed first, so the read is asked again
    await db()
      .delete(schema.characterEquipment)
      .where(eq(schema.characterEquipment.blizzardItemId, 990_101));

    const result = await refreshCharacterGear(
      fakeApi(() => {
        throw new IntegrationError("not_found", "Blizzard item: not found");
      }),
      characterId
    );

    expect(result.status).toBe("synced");
    expect(await wornLevelsOf(characterId)).toEqual([null]);
  });
});
