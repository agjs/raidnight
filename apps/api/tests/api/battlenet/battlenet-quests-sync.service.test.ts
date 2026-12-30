import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from "bun:test";
import { refreshCharacterQuests } from "../../../src/api/battlenet";
import { raidEntryOf } from "../../../src/api/raids/raids-entry.service";
import { type IBlizzardApi } from "../../../src/clients/blizzard/blizzard-client.types";
import { IntegrationError } from "../../../src/clients/http/integration-errors";
import { requireFirst } from "../../../src/lib/collections/require";
import {
  db,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";

const ONYXIA = "onyxias-lair";

const HORDE_LAST = 6602;

const ALLIANCE_LAST = 6502;

const tag = `quests-${Math.random().toString(36).slice(2, 8)}`;

let characterId: string;

function apiWith(completedQuests: () => Promise<unknown>): IBlizzardApi {
  const nothing = () => Promise.resolve({});

  return {
    equipment: nothing,
    professions: nothing,
    completedQuests,
    specializations: nothing,
    media: nothing,
    itemMedia: nothing,
  };
}

const finished = (...ids: number[]) =>
  apiWith(() => Promise.resolve({ quests: ids.map((id) => ({ id })) }));

const failing = (kind: "not_found" | "auth") =>
  apiWith(() => Promise.reject(new IntegrationError(kind, "no")));

async function progress() {
  const entry = await raidEntryOf(ONYXIA, characterId);

  return entry?.progress ?? null;
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  const user = requireFirst(
    await db()
      .insert(schema.users)
      .values({ discordId: tag, displayName: tag })
      .returning({ id: schema.users.id }),
    "user"
  );
  const character = requireFirst(
    await db()
      .insert(schema.characters)
      .values({
        userId: user.id,
        firstName: tag,
        surname: "Tester",
        region: "EU",
        faction: "Horde",
        class: "Warrior",
        mainRole: "tank",
        spec: "Protection",
      })
      .returning({ id: schema.characters.id }),
    "character"
  );

  characterId = character.id;
});

beforeEach(async () => {
  await db()
    .delete(schema.characterRaidEntry)
    .where(eq(schema.characterRaidEntry.characterId, characterId));
});

afterAll(async () => {
  await db().delete(schema.users).where(eq(schema.users.discordId, tag));
});

describe("raid entry quests", () => {
  test("a character never read has the start of its own faction's chain and no progress", async () => {
    const entry = await raidEntryOf(ONYXIA, characterId);

    expect(entry?.name).toBe("Drakefire Amulet");
    expect(entry?.start).toContain("Kargath");
    expect(entry?.progress).toBeNull();
    expect(await raidEntryOf("barrow-deeps", characterId)).toBeNull();
  });

  test("part of the chain is progress; the last quest finishes it", async () => {
    await refreshCharacterQuests(finished(4903, 4941, 1), characterId);
    expect(await progress()).toMatchObject({
      finished: false,
      questsDone: 2,
      questsTotal: 14,
    });
    await refreshCharacterQuests(finished(HORDE_LAST), characterId);
    expect(await progress()).toMatchObject({ finished: true });
  });

  test("the other faction's chain does not count", async () => {
    await refreshCharacterQuests(finished(ALLIANCE_LAST), characterId);
    expect(await progress()).toMatchObject({ finished: false, questsDone: 0 });
  });

  test("a failed read, or one without a list, keeps what was known", async () => {
    await refreshCharacterQuests(finished(HORDE_LAST), characterId);
    expect(await refreshCharacterQuests(failing("auth"), characterId)).toEqual({
      status: "kept",
    });
    expect(
      await refreshCharacterQuests(
        apiWith(() => Promise.resolve({})),
        characterId
      )
    ).toEqual({ status: "kept" });
    expect(await progress()).toMatchObject({ finished: true });
  });

  test("a character the game does not know goes back to unknown", async () => {
    await refreshCharacterQuests(finished(HORDE_LAST), characterId);
    await refreshCharacterQuests(failing("not_found"), characterId);
    expect(await progress()).toBeNull();
  });
});
