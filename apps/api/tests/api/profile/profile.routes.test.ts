import { beforeAll, describe, expect, test } from "bun:test";
import { treaty } from "@elysiajs/eden";
import { refreshCharacterProfessions } from "../../../src/api/battlenet";
import { type IBlizzardApi } from "../../../src/clients/blizzard/blizzard-client.types";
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
import { armoryUrl } from "../../../src/lib/professions/professions";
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

/** A Blizzard client whose profession answer is the given one; the other reads are not used here. */
function fakeProfessionsApi(professions: () => Promise<unknown>): IBlizzardApi {
  return {
    equipment: () => Promise.resolve({}),
    professions,
    completedQuests: () => Promise.resolve({}),
    specializations: () => Promise.resolve({}),
    media: () => Promise.resolve({}),
    itemMedia: () => Promise.resolve({}),
  };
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

let quill: string;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
});

describe("profile", () => {
  test("signed-out callers get nothing", async () => {
    expect(await statusOf(api.api.players.get())).toBe(401);
    expect(await statusOf(api.api.me.profile.get())).toBe(401);
  });

  test("a player saves a name, a line about themselves and two professions", async () => {
    const saved = await api.api.me.profile.put(
      {
        realName: "  Sam  ",
        about: "Dad of two.\nUsually late.",
        professions: ["Alchemy", "herbalism"],
      },
      signedInAs(quill)
    );

    expect(saved.status).toBe(200);
    const { data: mine } = await api.api.me.profile.get(signedInAs(quill));
    const profile = must(mine?.profile, "the profile");

    expect(profile.realName).toBe("Sam");
    expect(profile.about).toBe("Dad of two. Usually late.");
    expect(profile.professions.map((profession) => profession.name)).toEqual([
      "Alchemy",
      "Herbalism",
    ]);
    expect(profile.professions[0]?.makes).toContain("Flasks");
    expect(mine?.fromGame).toBe(false);
    expect(mine?.choices.some((choice) => choice.name === "Cooking")).toBe(
      false
    );
    const { data: all } = await api.api.players.get(signedInAs(quill));
    const row = must(
      all?.find((player) => player.name === "Quill"),
      "Quill in the community"
    );

    expect(row.realName).toBe("Sam");
    expect(row.armoryUrl).toBe(armoryUrl("EU", row.name, row.surname));
  });

  test("three professions, a secondary one or an unknown one are refused", async () => {
    expect(
      await statusOf(
        api.api.me.profile.put(
          { professions: ["Alchemy", "Mining", "Tailoring"] },
          signedInAs(quill)
        )
      )
    ).toBe(400);
    expect(
      await statusOf(
        api.api.me.profile.put({ professions: ["Cooking"] }, signedInAs(quill))
      )
    ).toBe(400);
    expect(
      await statusOf(
        api.api.me.profile.put(
          { professions: ["Basket weaving"] },
          signedInAs(quill)
        )
      )
    ).toBe(400);
  });

  test("clearing the name and about stores nothing", async () => {
    await api.api.me.profile.put(
      { realName: "", about: "  " },
      signedInAs(quill)
    );
    const { data: mine } = await api.api.me.profile.get(signedInAs(quill));

    expect(mine?.profile?.realName).toBeNull();
    expect(mine?.profile?.about).toBeNull();
    expect(mine?.profile?.professions.length).toBe(2); // professions untouched when not sent
  });

  test("a game sync replaces the player's professions and then owns them", async () => {
    const { data: mine } = await api.api.me.profile.get(signedInAs(quill));
    const characterId = must(mine?.profile?.characterId, "the character id");
    const gameApi = fakeProfessionsApi(() =>
      Promise.resolve({
        primaries: [
          {
            profession: { name: "Enchanting" },
            tiers: [
              {
                tier: { name: "Forever Enchanting" },
                skill_points: 290,
                max_skill_points: 300,
              },
            ],
          },
          { profession: { name: "Made Up" }, tiers: [] },
        ],
        secondaries: [
          {
            profession: { name: "Cooking" },
            tiers: [{ skill_points: 120, max_skill_points: 300 }],
          },
        ],
      })
    );

    expect(await refreshCharacterProfessions(gameApi, characterId)).toEqual({
      status: "synced",
      count: 2,
    });
    const { data: after } = await api.api.me.profile.get(signedInAs(quill));

    expect(after?.fromGame).toBe(true);
    expect(
      after?.profile?.professions.map(
        (profession) => `${profession.name} ${String(profession.skill)}`
      )
    ).toEqual(["Enchanting 290", "Cooking 120"]);
    // once a game sync owns the professions, the player's own choice is ignored
    await api.api.me.profile.put(
      { professions: ["Mining"] },
      signedInAs(quill)
    );
    const { data: still } = await api.api.me.profile.get(signedInAs(quill));

    expect(
      still?.profile?.professions.map((profession) => profession.name)
    ).toEqual(["Enchanting", "Cooking"]);
  });

  test("an empty game answer keeps what is stored", async () => {
    const { data: mine } = await api.api.me.profile.get(signedInAs(quill));
    const characterId = must(mine?.profile?.characterId, "the character id");
    const emptyApi = fakeProfessionsApi(() => Promise.resolve({}));

    expect(await refreshCharacterProfessions(emptyApi, characterId)).toEqual({
      status: "kept",
    });
  });
});

describe("several characters", () => {
  let mageSpec = "";

  beforeAll(async () => {
    const [mage] = await db()
      .select({ spec: schema.characters.spec })
      .from(schema.characters)
      .where(eq(schema.characters.class, "Mage"));

    mageSpec = must(mage, "a Mage character").spec;
  });

  const body = (firstName: string, extra: Record<string, unknown> = {}) => ({
    firstName,
    surname: "Alt",
    region: "EU" as const,
    faction: "Horde" as const,
    class: "Mage",
    mainRole: "ranged" as const,
    spec: mageSpec,
    ...extra,
  });

  test("a person adds a character, which is then the one played here; they can switch back", async () => {
    const { data: before } = await api.api.me.get(signedInAs(quill));
    const beforeCharacter = must(before?.character, "the played character");

    expect(before?.characters.length).toBe(1);
    const made = await api.api.me.character.put(
      { ...body("Quillalt"), id: "new" },
      signedInAs(quill)
    );

    expect(made.status).toBe(200);
    const { data: after } = await api.api.me.get(signedInAs(quill));

    expect(after?.characters.map((character) => character.firstName)).toEqual([
      "Quill",
      "Quillalt",
    ]);
    expect(after?.character?.firstName).toBe("Quillalt");
    // the community's players now show the new character for Quill, once
    const { data: players } = await api.api.players.get(signedInAs(quill));

    expect(
      players
        ?.filter((player) => player.userId === before?.user.id)
        .map((player) => player.name)
    ).toEqual(["Quillalt"]);
    expect(
      await statusOf(
        api.api.me.play.post(
          { characterId: beforeCharacter.id },
          signedInAs(quill)
        )
      )
    ).toBe(200);
    const { data: switched } = await api.api.me.get(signedInAs(quill));

    expect(switched?.character?.firstName).toBe("Quill");
  });

  test("a character name is unique in its region, and nobody plays or edits a character that is not theirs", async () => {
    const taken = await api.api.me.character.put(
      { ...body("Brakk", { id: "new" }), surname: "Stonehollow" },
      signedInAs(quill)
    );

    expect(taken.status).toBe(409);
    const [brakk] = await db()
      .select({ id: schema.characters.id })
      .from(schema.characters)
      .where(eq(schema.characters.firstName, "Brakk"));
    const brakkChar = must(brakk, "Brakk's character").id;

    expect(
      await statusOf(
        api.api.me.play.post({ characterId: brakkChar }, signedInAs(quill))
      )
    ).toBe(404);
    expect(
      await statusOf(
        api.api.me.character.put(
          { ...body("Stolen"), id: brakkChar },
          signedInAs(quill)
        )
      )
    ).toBe(404);
  });
});
