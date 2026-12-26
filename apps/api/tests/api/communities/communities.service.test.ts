import { beforeAll, describe, expect, test } from "bun:test";
import { communitiesOf, createCommunity } from "../../../src/api/communities";
import {
  communityName,
  slugOf,
} from "../../../src/lib/community-name/community-name";
import {
  call,
  objectOf,
  seedCommunityFixtures,
  statusOf,
  userIdOf,
} from "./communities.test-helpers";

let quill = "";
let mendra = "";

beforeAll(async () => {
  ({ quill, mendra } = await seedCommunityFixtures());
});

describe("community names", () => {
  test("names are checked and turned into an address", () => {
    expect(communityName("  The   Late Shift ").ok).toBe(true);
    expect(slugOf("The Late Shift")).toBe("the-late-shift");
    expect(communityName("ab").ok).toBe(false);
    expect(communityName("x".repeat(41)).ok).toBe(false);
    expect(communityName("visit www.spam.com").ok).toBe(false);
    expect(communityName("<script>").ok).toBe(false);
    expect(communityName("Admin").ok).toBe(false);
    expect(communityName("Raid Night").ok).toBe(false);
    expect(communityName("12345").ok).toBe(false);
  });
});

describe("starting a community", () => {
  test("anyone signed in starts a community and is its admin; names are unique; three is the most", async () => {
    const quillId = await userIdOf("Quill");

    expect(
      await statusOf("POST", "/api/communities", { body: { name: "Owls" } })
    ).toBe(401);
    const made = await call("POST", "/api/communities", {
      token: quill,
      body: { name: "Night Owls" },
    });

    expect(made.status).toBe(200);
    expect(objectOf(made).slug).toBe("night-owls");
    expect(
      await statusOf("POST", "/api/communities", {
        token: mendra,
        body: { name: "night owls" },
      })
    ).toBe(409);
    expect(
      await statusOf("POST", "/api/communities", {
        token: quill,
        body: { name: "a" },
      })
    ).toBe(400);
    const mine = await communitiesOf(quillId);

    expect(
      mine.map((community) => `${community.slug}:${community.role}`).sort()
    ).toEqual(["night-owls:admin", "the-late-shift:member"]);
    await createCommunity(quillId, "Second Owls");
    await createCommunity(quillId, "Third Owls");
    await expect(createCommunity(quillId, "Fourth Owls")).rejects.toThrow(
      "most one person can start"
    );
  });
});
