import { beforeAll, describe, expect, test } from "bun:test";
import { db, eq, schema } from "../../helpers/db";
import { must } from "../../helpers/must";
import {
  arrayField,
  call,
  objectOf,
  seedCommunityFixtures,
  statusOf,
  stringField,
  userIdOf,
} from "../communities/communities.test-helpers";

const SETTING = "/api/me/crafting";
const RECIPE = "Moonlit Tonic";
const ABROAD_RECIPE = "Farshore Tonic";
let owner = "";
let member = "";

beforeAll(async () => {
  const fixtures = await seedCommunityFixtures();

  owner = fixtures.quill;
  member = fixtures.mendra;
  const [alt] = await db()
    .insert(schema.characters)
    .values({
      userId: await userIdOf("Quill"),
      firstName: "Willow",
      surname: "Spring",
      region: "EU",
      faction: "alliance",
      class: "Mage",
      mainRole: "ranged",
      spec: "Frost",
    })
    .returning();

  await db()
    .insert(schema.characterRecipes)
    .values({
      characterId: must(alt, "another character").id,
      recipeId: 12345,
      name: RECIPE,
      profession: "Alchemy",
    });

  // a character on the American realms can make nothing for a community in Europe
  const [abroad] = await db()
    .insert(schema.characters)
    .values({
      userId: await userIdOf("Quill"),
      firstName: "Farwillow",
      surname: "Spring",
      region: "US",
      faction: "alliance",
      class: "Mage",
      mainRole: "ranged",
      spec: "Frost",
    })
    .returning();

  await db()
    .insert(schema.characterRecipes)
    .values({
      characterId: must(abroad, "a character abroad").id,
      recipeId: 12346,
      name: ABROAD_RECIPE,
      profession: "Alchemy",
    });
});

async function guide() {
  const result = await call("GET", "/api/crafting/guide", { token: member });

  expect(result.status).toBe(200);
  const page = objectOf(result);
  const recipe = arrayField(page, "professions")
    .flatMap((profession) => arrayField(profession, "recipes"))
    .find((item) => item.name === RECIPE);

  const abroad = arrayField(page, "professions")
    .flatMap((profession) => arrayField(profession, "recipes"))
    .find((item) => item.name === ABROAD_RECIPE);

  return { players: page.players, recipe, abroad };
}

async function setting(token: string) {
  const response = await call("GET", SETTING, { token });

  return response.body;
}

async function share(enabled: boolean) {
  const response = await call("PUT", SETTING, {
    token: owner,
    body: { enabled },
  });

  expect(response.status).toBe(200);
}

describe("sharing recipes from other characters", () => {
  test("only the owner can opt in and withdraw sharing", async () => {
    expect(await setting(owner)).toEqual({ enabled: false });
    const before = await guide();

    expect(before.recipe).toBeUndefined();
    await share(true);
    expect(await setting(owner)).toEqual({ enabled: true });
    expect(await setting(member)).toEqual({ enabled: false });
    expect(await guide()).toMatchObject({
      players: before.players,
      recipe: { makers: [{ name: "Quill", altName: "Willow" }] },
    });
    const shared = await guide();

    expect(shared.abroad).toBeUndefined();
    const [maker] = arrayField(must(shared.recipe, "shared recipe"), "makers");
    const makerId = stringField(
      must(maker, "community crafter"),
      "characterId"
    );
    const order = () =>
      statusOf("POST", "/api/crafting/orders", {
        token: member,
        body: {
          batchId: crypto.randomUUID(),
          items: [
            { makerId, recipe: RECIPE, profession: "Alchemy", quantity: 1 },
          ],
        },
      });

    expect(await order()).toBe(200);
    const [placed] = await db()
      .select()
      .from(schema.craftOrders)
      .where(eq(schema.craftOrders.recipe, RECIPE));
    const path = `/api/crafting/orders/${encodeURIComponent(must(placed, "shared order").id)}`;

    expect(
      await statusOf("PUT", path, {
        token: owner,
        body: { status: "accepted" },
      })
    ).toBe(200);
    const [response] = await db()
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.kind, "craft-response"));

    expect(response?.text).toContain(
      "Please mail the materials to Willow in game."
    );
    await share(false);
    expect(await order()).toBe(409);
    expect(await guide()).toEqual(before);
  });
});
