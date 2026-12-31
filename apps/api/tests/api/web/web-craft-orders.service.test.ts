import { beforeAll, describe, test, expect } from "bun:test";
import { compose } from "../../../src/bot/compose/compose";
import { db, eq, schema } from "../../helpers/db";
import { must } from "../../helpers/must";
import {
  call,
  statusOf,
  seedCommunityFixtures,
  userIdOf,
  type ISeedFixtures,
} from "../communities/communities.test-helpers";

const path = "/api/crafting/orders";
let people: ISeedFixtures;
let makerId = "";
const item = { recipe: "Moonlit Tonic", profession: "Alchemy", quantity: 2 };

beforeAll(async () => {
  people = await seedCommunityFixtures();
  const [maker] = await db()
    .select()
    .from(schema.characters)
    .where(eq(schema.characters.userId, await userIdOf("Vexa")));

  makerId = must(maker, "Vexa").id;
  await db()
    .insert(schema.characterRecipes)
    .values(
      [item.recipe, "Flask of Supreme Power"].map((name, index) => ({
        name,
        profession: item.profession,
        characterId: makerId,
        recipeId: 12345 + index,
      }))
    );
});

async function list(token: string) {
  const response = await call("GET", path, { token });

  return response.body;
}

async function change(token: string, id: string, status: string) {
  return statusOf("PUT", `${path}/${id}`, { token, body: { status } });
}

describe("craft orders", () => {
  test("a bad maker or recipe rejects the entire cart", async () => {
    const body = {
      batchId: crypto.randomUUID(),
      items: [
        { ...item, makerId },
        { ...item, makerId, recipe: "Unknown Tonic" },
      ],
    };

    expect(await statusOf("POST", path, { token: people.quill, body })).toBe(
      409
    );
    expect(
      await statusOf("POST", path, {
        token: people.vexa,
        body: { ...body, items: [{ ...item, makerId }] },
      })
    ).toBe(409);
    expect(await list(people.quill)).toEqual([]);
  });

  test("a retry queues only one DM and only the crafter can advance the order", async () => {
    const body = {
      batchId: crypto.randomUUID(),
      items: [
        { ...item, makerId },
        { ...item, makerId, recipe: "Flask of Supreme Power" },
      ],
    };
    const submit = () => call("POST", path, { token: people.quill, body });
    const results = await Promise.all([submit(), submit()]);

    expect(results.map((result) => result.status)).toEqual([200, 200]);
    expect(await list(people.mendra)).toEqual([]);
    const rows = await db().select().from(schema.craftOrders);

    expect(rows).toHaveLength(2);
    const order = must(rows[0], "order");
    const other = must(rows[1], "other order");
    const messages = await db()
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.kind, "craft-request"));

    expect(messages).toHaveLength(1);
    expect(messages[0]?.userId).toBe(await userIdOf("Vexa"));
    expect(messages[0]?.text).toContain("Moonlit Tonic");
    const notice = must(messages[0], "the crafter's notification");
    const result = await compose(notice, "https://planner.example", Date.now());

    expect(result).toMatchObject({
      message: {
        content: notice.text,
        sections: [
          { text: "Quill requested", icon: null },
          { text: "2 × Moonlit Tonic (Vexa)", icon: null },
          {
            text: "2 × Flask of Supreme Power (Vexa)",
            icon: "https://render.worldofwarcraft.com/forever-eu/icons/56/inv_potion_41.jpg",
          },
        ],
        rows: [
          [
            {
              kind: "link",
              url: "https://planner.example/c/the-late-shift/lead/crafting",
            },
          ],
        ],
      },
    });
    expect(await list(people.vexa)).toMatchObject([
      { incoming: true, customer: "Quill" },
      { incoming: true },
    ]);
    expect(await change(people.quill, order.id, "accepted")).toBe(409);
    expect(await change(people.mendra, order.id, "accepted")).toBe(409);
    expect(await change(people.vexa, order.id, "completed")).toBe(409);
    expect(await change(people.vexa, order.id, "accepted")).toBe(200);
    expect(await change(people.vexa, order.id, "declined")).toBe(409);
    expect(await change(people.vexa, order.id, "completed")).toBe(200);
    expect(await change(people.vexa, other.id, "declined")).toBe(200);
    expect(await change(people.vexa, other.id, "accepted")).toBe(409);
    expect(await list(people.quill)).toContainEqual(
      expect.objectContaining({
        incoming: false,
        id: order.id,
        status: "completed",
      })
    );
    const replies = await db()
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.kind, "craft-response"));

    expect(replies).toHaveLength(3);
    const reminders = replies.filter((reply) =>
      reply.text.includes("mail the materials")
    );

    expect(reminders).toHaveLength(1);
    expect(reminders[0]?.text).toBe(
      `Vexa accepted your order for 2 × ${order.recipe}. Please mail the materials to Vexa in game.`
    );
    expect(new Set(replies.map((row) => row.userId))).toEqual(
      new Set([await userIdOf("Quill")])
    );
  });
});
