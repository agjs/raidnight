import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import {
  recomputeGearScores,
  refreshCharacterGear,
  storeGearScore,
} from "../../../src/api/battlenet";
import { type IBlizzardApi } from "../../../src/clients/blizzard/blizzard-client.types";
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
});

const tag = Math.random().toString(36).slice(2, 8);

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
  // the game's id of the item; one the item table does not know when left out
  gameId?: number;
  inventoryType?: string;
}

async function wear(characterId: string, worn: IWorn[]): Promise<void> {
  await db()
    .insert(schema.characterEquipment)
    .values(
      worn.map((piece, index) => ({
        characterId,
        slot: piece.slot,
        blizzardItemId: piece.gameId ?? 990_000 + index,
        name: `Item ${index}`,
        itemLevel: piece.itemLevel,
        itemId: null,
        matched: false,
        quality: piece.quality,
        inventoryType: piece.inventoryType ?? null,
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

async function storedOf(characterId: string) {
  return requireFirst(
    await db()
      .select({
        gearScore: schema.characters.gearScore,
        gearItemLevel: schema.characters.gearItemLevel,
        gearUnknownItems: schema.characters.gearUnknownItems,
      })
      .from(schema.characters)
      .where(eq(schema.characters.id, characterId)),
    "the character"
  );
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

  test("an item's level comes from the item table, whatever the game said or did not say", async () => {
    const characterId = await seedCharacter("Mage");

    // 280986 is an item level 70 epic helm in the table: (70 - 0.25) / 1.6275 x 1.8618 = 79.79
    await wear(characterId, [
      { slot: "head", itemLevel: null, quality: "Epic", gameId: 280_986 },
    ]);

    expect(await storeGearScore(characterId)).toBe(79);
    expect(await storedOf(characterId)).toEqual({
      gearScore: 79,
      gearItemLevel: 70,
      gearUnknownItems: 0,
    });

    // a level Battle.net once gave for the item does not replace the table's
    const other = await seedCharacter("Mage");

    await wear(other, [
      { slot: "head", itemLevel: 99, quality: "Epic", gameId: 280_986 },
    ]);
    expect(await storeGearScore(other)).toBe(79);
  });

  test("a two-hander is told by Battle.net's word, then by the table, then by the tooltip", async () => {
    const byWord = await seedCharacter("Warrior");
    const byTable = await seedCharacter("Warrior");
    const notTwoHand = await seedCharacter("Warrior");

    // 278991 is an item level 62 epic two-hander in the table: (62 - 0.25) / 1.6275 x 1.8618 = 70.64, x 2 = 141
    await wear(byWord, [
      {
        slot: "main_hand",
        itemLevel: 62,
        quality: "Epic",
        inventoryType: "TWOHWEAPON",
      },
    ]);
    await wear(byTable, [
      { slot: "main_hand", itemLevel: null, quality: null, gameId: 278_991 },
    ]);
    // Battle.net's word wins over a tooltip that says otherwise
    await wear(notTwoHand, [
      {
        slot: "main_hand",
        itemLevel: 62,
        quality: "Epic",
        twoHand: true,
        inventoryType: "WEAPON",
      },
    ]);

    expect(await storeGearScore(byWord)).toBe(141);
    expect(await storeGearScore(byTable)).toBe(141);
    expect(await storeGearScore(notTwoHand)).toBe(70);
  });

  test("an item the table does not know is counted as the average of the others, and counted as unknown", async () => {
    const characterId = await seedCharacter("Mage");

    await wear(characterId, [
      { slot: "head", itemLevel: null, quality: "Epic", gameId: 280_986 },
      { slot: "legs", itemLevel: null, quality: "Rare" },
      { slot: "neck", itemLevel: null, quality: "Rare" },
    ]);

    // head 79 for weight 1; legs (weight 1) and neck (0.5625) are guessed at 79 a weight: 79 + 79 + 44.4
    expect(await storeGearScore(characterId)).toBe(202);
    expect(await storedOf(characterId)).toEqual({
      gearScore: 202,
      gearItemLevel: 70,
      gearUnknownItems: 2,
    });
  });

  test("no worn gear read: nothing is stored and the score stands", async () => {
    const characterId = await seedCharacter("Mage", 512);

    expect(await storeGearScore(characterId)).toBeNull();
    expect(await storedScoreOf(characterId)).toBe(512);
  });

  test("gear read but no item level known at all: there is no score", async () => {
    const characterId = await seedCharacter("Mage", 2040);

    await wear(characterId, [
      { slot: "head", itemLevel: null, quality: "Epic" },
    ]);

    expect(await storeGearScore(characterId)).toBeNull();
    expect(await storedOf(characterId)).toEqual({
      gearScore: null,
      gearItemLevel: null,
      gearUnknownItems: 1,
    });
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

describe("the gear refresh", () => {
  test("asks Battle.net for the worn gear and its icons only: no item is looked up for its level", async () => {
    const characterId = await seedCharacter("Warrior");
    const asked: string[] = [];
    const api: IBlizzardApi = {
      equipment: () => {
        asked.push("equipment");

        return Promise.resolve({
          equipped_items: [
            {
              item: { id: 280_986 },
              slot: { type: "HEAD" },
              name: "Table Helm",
              quality: { type: "EPIC", name: "Epic" },
              inventory_type: { type: "HEAD" },
            },
          ],
        });
      },
      professions: () => Promise.resolve({ primaries: [] }),
      completedQuests: () => Promise.resolve({}),
      specializations: () => Promise.resolve({}),
      media: () => Promise.resolve({}),
      itemMedia: () => {
        asked.push("icon");

        return Promise.resolve({});
      },
    };

    const result = await refreshCharacterGear(api, characterId);

    expect(result.status).toBe("synced");
    expect(asked).toEqual(["equipment", "icon"]);
    expect(await storeGearScore(characterId)).toBe(79);
  });
});
