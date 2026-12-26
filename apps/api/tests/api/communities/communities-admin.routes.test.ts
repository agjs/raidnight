import { beforeAll, describe, expect, test } from "bun:test";
import { seedCommunityFixtures, statusOf } from "./communities.test-helpers";

let quill = "";

beforeAll(async () => {
  ({ quill } = await seedCommunityFixtures());
});

describe("community admin routes", () => {
  test("only an admin may rename or close, through the routes", async () => {
    expect(
      await statusOf("PUT", "/api/admin/community", {
        token: quill,
        body: { name: "Mine Now" },
      })
    ).toBe(403);
    expect(
      await statusOf("POST", "/api/admin/community/close", { token: quill })
    ).toBe(403);
  });
});
