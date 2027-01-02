import { beforeAll, describe, expect, test } from "bun:test";
import { communityPage } from "../../../src/api/communities";
import { db, eq, schema } from "../../helpers/db";
import { must } from "../../helpers/must";
import {
  arrayField,
  call,
  objectField,
  objectOf,
  seedCommunityFixtures,
  statusOf,
  stringField,
  userIdOf,
} from "./communities.test-helpers";

const PAGE = "/api/communities/the-late-shift";

const RECRUITING = "/api/lead/recruiting";

let quill = "";
let mendra = "";
let vexa = "";

beforeAll(async () => {
  ({ quill, mendra, vexa } = await seedCommunityFixtures());
});

async function changeCommunity(
  values: Partial<typeof schema.communities.$inferInsert>
) {
  await db()
    .update(schema.communities)
    .set(values)
    .where(eq(schema.communities.slug, "the-late-shift"));
}

describe("a community's page, read by someone who is not signed in", () => {
  test("it tells about the community and gives away no id of a raid, no name of a player and no invite", async () => {
    await changeCommunity({ gameInvite: "SECRET-GAME-INVITE" });
    const res = await call("GET", PAGE);
    const page = objectOf(res);
    const text = JSON.stringify(page);

    expect(res.status).toBe(200);
    expect(page).toMatchObject({ you: "none", gameInvite: null });
    expect(arrayField(page, "upcomingRaids").length).toBeGreaterThan(0);
    expect(arrayField(page, "recentRaids").length).toBeGreaterThan(0);
    expect(arrayField(page, "roster").length).toBeGreaterThan(0);

    const raids = await db()
      .select({ id: schema.scheduledRaids.id })
      .from(schema.scheduledRaids);
    const people = await db()
      .select({ id: schema.users.id, name: schema.users.displayName })
      .from(schema.users);
    const contact = stringField(objectField(page, "contact"), "name");

    expect(raids.filter((raid) => text.includes(raid.id))).toEqual([]);
    expect(people.filter((person) => text.includes(person.id))).toEqual([]);
    expect(
      people.filter(
        (person) =>
          text.includes(`"${person.name}"`) && !contact.startsWith(person.name)
      )
    ).toEqual([]);
    expect(text).not.toContain("sample-invite-code");
    expect(text).not.toContain("SECRET-GAME-INVITE");
  });

  test("a private community and one that does not exist answer the same", async () => {
    const unknown = await call("GET", "/api/communities/no-such-place");

    await changeCommunity({ publicApprovedAt: null });
    const hidden = await call("GET", PAGE);

    expect(hidden.status).toBe(404);
    expect(hidden.body).toEqual(unknown.body);
    expect(await statusOf("GET", PAGE, { token: mendra })).toBe(200);
    await changeCommunity({ publicApprovedAt: new Date() });
    // the list, and asking to join, need a sign-in
    expect(await statusOf("GET", "/api/communities")).toBe(401);
    expect(await statusOf("POST", `${PAGE}/requests`, { body: {} })).toBe(401);
  });

  test("a description changed without its formatting shows the new words", async () => {
    await changeCommunity({
      about: "New words",
      aboutDoc: {
        type: "doc",
        content: [
          { type: "paragraph", content: [{ type: "text", text: "Old words" }] },
        ],
      },
    });
    const page = await communityPage("the-late-shift", null);

    expect(JSON.stringify(page.aboutDoc)).toContain("New words");
    expect(JSON.stringify(page.aboutDoc)).not.toContain("Old words");
  });
});

describe("what the community looks for", () => {
  const wanted = [{ cls: "Priest", group: "healer", level: "wanted" }];

  test("only a leader reads and saves it, and the page shows it", async () => {
    expect(await statusOf("GET", RECRUITING)).toBe(401);
    expect(await statusOf("GET", RECRUITING, { token: mendra })).toBe(403);
    expect(
      await statusOf("PUT", RECRUITING, {
        token: mendra,
        body: { recruiting: [], contact: true },
      })
    ).toBe(403);
    const saved = await call("PUT", RECRUITING, {
      token: vexa,
      body: { recruiting: wanted, contact: false },
    });

    expect(saved.status).toBe(200);
    expect(objectOf(await call("GET", PAGE)).recruiting).toEqual(wanted);
  });

  test("anything that is not a class in a role it plays is refused", async () => {
    const refused = [
      [{ cls: "Mage", group: "tank", level: "wanted" }],
      [{ cls: "<b>Mage</b>", group: "damage", level: "wanted" }],
      [{ cls: "Mage", group: "damage", level: "desperate" }],
      [...wanted, ...wanted],
      Array.from({ length: 500 }, () => wanted[0]),
    ];

    for (const recruiting of refused) {
      const status = await statusOf("PUT", RECRUITING, {
        token: vexa,
        body: { recruiting, contact: false },
      });

      expect([400, 422]).toContain(status);
    }

    expect(objectOf(await call("GET", PAGE)).recruiting).toEqual(wanted);
  });

  test("a leader shows only their own character, and is gone from the page once they no longer lead", async () => {
    const before = objectOf(await call("GET", PAGE)).contact;

    // Vexa not wanting to be shown does not take Quill off the page
    await call("PUT", RECRUITING, {
      token: vexa,
      body: { recruiting: wanted, contact: false },
    });
    expect(objectOf(await call("GET", PAGE)).contact).toEqual(before);

    await call("PUT", RECRUITING, {
      token: vexa,
      body: { recruiting: wanted, contact: true },
    });
    expect(
      stringField(
        objectField(objectOf(await call("GET", PAGE)), "contact"),
        "name"
      )
    ).toContain("Vexa");

    const vexaId = await userIdOf("Vexa");
    const [membership] = await db()
      .select()
      .from(schema.memberships)
      .where(eq(schema.memberships.userId, vexaId));

    await db()
      .update(schema.memberships)
      .set({ role: "member" })
      .where(eq(schema.memberships.userId, vexaId));
    expect(objectOf(await call("GET", PAGE)).contact).toBeNull();
    await db()
      .update(schema.memberships)
      .set({ role: must(membership, "membership").role })
      .where(eq(schema.memberships.userId, vexaId));
  });

  test("the address reads the same for a signed-in member", async () => {
    expect(objectOf(await call("GET", PAGE, { token: quill })).you).toBe(
      "member"
    );
  });
});
