import { beforeAll, describe, test, expect } from "bun:test";
import { playerById } from "../../../src/bot/data/data";
import { handleButton } from "../../../src/bot/handlers/buttons";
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
    const rows = await db()
      .select()
      .from(schema.craftOrders)
      .orderBy(schema.craftOrders.id);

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

    const deps = { site: "https://planner.example", now: Date.now };
    const maker = must(await playerById(order.crafterId), "the assigned maker");
    const buyer = must(await playerById(order.customerId), "the customer");
    const accept = `co:${order.id}:y`;

    expect(result).toMatchObject({
      message: {
        embed: {
          heading: "Quill’s crafting order",
          description: `➜ **2 × ${order.recipe}**\n• 2 × ${other.recipe}`,
        },
        rows: [
          [
            { label: "Validate", id: accept },
            { label: "Decline", id: `co:${order.id}:n` },
            { url: "https://planner.example/c/the-late-shift/lead/crafting" },
          ],
        ],
      },
    });
    await expect(handleButton(accept, buyer, deps)).rejects.toThrow();
    await expect(handleButton("co:wrong:y", maker, deps)).rejects.toThrow();
    expect(await list(people.vexa)).toMatchObject([
      { incoming: true, customer: "Quill" },
      { incoming: true },
    ]);
    expect(await change(people.quill, order.id, "accepted")).toBe(409);
    expect(await change(people.mendra, order.id, "accepted")).toBe(409);
    expect(await change(people.vexa, order.id, "completed")).toBe(409);
    const next = await handleButton(accept, maker, deps);
    const decline = `co:${other.id}:n`;

    expect(next).toMatchObject({
      mode: "update",
      message: {
        embed: {
          description: `✓ 2 × ${order.recipe}\n➜ **2 × ${other.recipe}**`,
        },
        rows: [
          [
            { label: "Validate" },
            { label: "Decline", id: decline },
            { label: "Open Crafting" },
          ],
        ],
      },
    });
    expect(await handleButton(accept, maker, deps)).toEqual(next);
    expect(await change(people.vexa, order.id, "declined")).toBe(409);
    expect(await change(people.vexa, order.id, "completed")).toBe(200);
    const done = await handleButton(decline, maker, deps);

    expect(done.message.embed?.description).toBe(
      `✓✓ 2 × ${order.recipe}\n✗ 2 × ${other.recipe}`
    );
    expect(done.message.rows).toEqual([
      [
        {
          kind: "link",
          label: "Open Crafting",
          url: "https://planner.example/c/the-late-shift/lead/crafting",
        },
      ],
    ]);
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
    const accepted = must(
      replies.find((reply) => reply.text.includes("accepted")),
      "acceptance"
    );
    const confirmation = await compose(accepted, deps.site, Date.now());

    expect(JSON.stringify(confirmation)).toContain(
      "mail the materials to **Vexa**"
    );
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

  test("every recipe in a long cart reaches Discord exactly once", async () => {
    const recipes = Array.from(
      { length: 50 },
      (_, index) => `Tonic ${String(index)} ${"x".repeat(180)}`
    );
    const items = recipes.map((recipe) => ({ ...item, makerId, recipe }));

    await db()
      .insert(schema.characterRecipes)
      .values(
        recipes.map((name, index) => ({
          name,
          profession: item.profession,
          characterId: makerId,
          recipeId: 800000 + index,
        }))
      );
    expect(
      await statusOf("POST", path, {
        token: people.mendra,
        body: { batchId: crypto.randomUUID(), items },
      })
    ).toBe(200);
    const messages = await db()
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.kind, "craft-request"));
    const descriptions: string[] = [];

    for (const notice of messages.filter((row) => row.text.includes("xxx"))) {
      const result = await compose(
        notice,
        "https://planner.example",
        Date.now()
      );

      if ("message" in result) {
        const description = must(
          result.message.embed?.description,
          "a list of crafts"
        );

        expect(description.length).toBeLessThanOrEqual(4096);
        expect(result.message.embed?.footer).toContain("Part ");
        descriptions.push(description);
      }
    }

    expect(descriptions.length).toBeGreaterThan(1);
    const lines = descriptions.join("\n").split("\n");

    expect(lines).toHaveLength(recipes.length);

    for (const recipe of recipes) {
      expect(
        lines.some(
          (line) => line === `➜ **2 × ${recipe}**` || line === `• 2 × ${recipe}`
        )
      ).toBe(true);
    }
  });
});
