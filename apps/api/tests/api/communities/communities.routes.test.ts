import { beforeAll, describe, expect, test } from "bun:test";
import { createCommunity } from "../../../src/api/communities";
import { db, eq, schema } from "../../helpers/db";
import { must } from "../../helpers/must";
import {
  arrayField,
  call,
  objectField,
  objectOf,
  seedCommunityFixtures,
  statusOf,
  userIdOf,
  statusWithCommunity,
  withCommunity,
} from "./communities.test-helpers";

const OWLS_SLUG = "night-owls";
const LATE_SHIFT_SLUG = "the-late-shift";

let quill = "";
let mendra = "";
let brakk = "";

beforeAll(async () => {
  ({ quill, mendra, brakk } = await seedCommunityFixtures());
  await createCommunity(await userIdOf("Quill"), "Night Owls");
});

describe("acting in a community", () => {
  test("the header picks the community; a person is nobody in a community they are not in", async () => {
    // Quill is admin of Night Owls and a member of the sample community
    expect(
      await statusWithCommunity(quill, OWLS_SLUG, "/api/admin/invite")
    ).toBe(200);
    expect(
      await statusWithCommunity(quill, LATE_SHIFT_SLUG, "/api/admin/invite")
    ).toBe(403);
    // in two communities and naming none: no community is assumed
    expect(await statusOf("GET", "/api/calendar", { token: quill })).toBe(403);
    // Mendra is not in Night Owls
    expect(await statusWithCommunity(mendra, OWLS_SLUG, "/api/calendar")).toBe(
      403
    );
    // a raid of the sample community does not exist for someone acting in Night Owls
    const [raid] = await db().select().from(schema.scheduledRaids);
    const raidPath = `/api/raids/${encodeURIComponent(must(raid, "raid").id)}`;

    expect(await statusWithCommunity(quill, OWLS_SLUG, raidPath)).toBe(404);
    expect(await statusWithCommunity(quill, LATE_SHIFT_SLUG, raidPath)).toBe(
      200
    );
    // the new community starts empty and brings Quill's character along
    const calendar = await withCommunity(quill, OWLS_SLUG, "/api/calendar");

    expect(calendar.body).toEqual([]);
    const me = await withCommunity(quill, OWLS_SLUG, "/api/me");

    expect(objectField(objectOf(me), "character").firstName).toBe("Quill");
  });
});

describe("a community's rules", () => {
  beforeAll(async () => {
    // Quill is in one community only, so the rules routes pick it without a header
    await db()
      .delete(schema.communities)
      .where(eq(schema.communities.createdByUserId, await userIdOf("Quill")));
  });

  test("an admin writes them, members read them, and only what the rules allow is kept", async () => {
    expect(
      objectOf(await call("GET", "/api/community/rules", { token: quill }))
    ).toEqual({ rules: null, updatedAt: null });
    const doc = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Be on time.", marks: [{ type: "bold" }] },
          ],
        },
        { type: "heading", content: [{ type: "text", text: "dropped" }] },
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [
                {
                  type: "paragraph",
                  content: [{ type: "text", text: "Flask up" }],
                },
              ],
            },
          ],
        },
      ],
    };

    expect(
      await statusOf("PUT", "/api/admin/community/rules", {
        token: quill,
        body: { rules: doc },
      })
    ).toBe(403);
    expect(
      await statusOf("PUT", "/api/admin/community/rules", {
        token: brakk,
        body: { rules: doc },
      })
    ).toBe(200);
    const read = objectOf(
      await call("GET", "/api/community/rules", { token: quill })
    );
    const blocks = arrayField(objectField(read, "rules"), "content");

    expect(blocks.map((block) => block.type)).toEqual([
      "paragraph",
      "bulletList",
    ]);
    expect(read.updatedAt).not.toBeNull();
    expect(
      await statusOf("PUT", "/api/admin/community/rules", {
        token: brakk,
        body: { rules: "<p>html</p>" },
      })
    ).toBe(400);
    // emptied again: no rules
    await call("PUT", "/api/admin/community/rules", {
      token: brakk,
      body: { rules: { type: "doc", content: [{ type: "paragraph" }] } },
    });
    expect(
      objectOf(await call("GET", "/api/community/rules", { token: quill }))
        .rules
    ).toBeNull();
  });
});
