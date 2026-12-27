import { beforeAll, describe, expect, test } from "bun:test";
import { landingAfterSignIn } from "../../../src/api/auth/auth.service";
import { admitDiscordIdentity } from "../../../src/api/membership";
import { db, eq, schema } from "../../helpers/db";
import { must } from "../../helpers/must";
import { inviteCode, sampleCommunity } from "../../helpers/sample";
import {
  seedCommunityFixtures,
  userIdOf,
} from "../communities/communities.test-helpers";

const UNKNOWN_RAID = "00000000-0000-4000-8000-000000000000";
const SLUG = "the-late-shift";

let raidId = "";

beforeAll(async () => {
  await seedCommunityFixtures();
  const community = must(await sampleCommunity(), "the sample community");
  const [raid] = await db()
    .select({ id: schema.scheduledRaids.id })
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.communityId, community.id));

  raidId = must(raid, "a sample raid").id;
});

/** The address of the sample raid inside its community. */
function raidAddress(): string {
  return `/c/${SLUG}/raid/${encodeURIComponent(raidId)}`;
}

describe("where a sign-in ends", () => {
  test("without a raid: the community joined, or the start page", async () => {
    const userId = await userIdOf("Quill");

    expect(await landingAfterSignIn({ userId, joinedSlug: null }, null)).toBe(
      "/"
    );
    expect(await landingAfterSignIn({ userId, joinedSlug: SLUG }, null)).toBe(
      `/c/${SLUG}`
    );
  });

  test("a member who signs in from a raid link lands on that raid", async () => {
    const userId = await userIdOf("Quill");

    expect(await landingAfterSignIn({ userId, joinedSlug: null }, raidId)).toBe(
      raidAddress()
    );
  });

  test("someone who is not a member is not told where the raid is", async () => {
    const stranger = await admitDiscordIdentity({
      discordId: "920000000000000001",
      displayName: "Raid Link Stranger",
      timeZone: "UTC",
      invite: null,
      adminDiscordIds: [],
    });

    expect(await landingAfterSignIn(stranger, raidId)).toBe("/");
  });

  test("a raid invite joins the community and lands on the raid", async () => {
    const invited = await admitDiscordIdentity({
      discordId: "920000000000000002",
      displayName: "Raid Invited",
      timeZone: "UTC",
      invite: await inviteCode(),
      adminDiscordIds: [],
    });

    expect(invited.joinedSlug).toBe(SLUG);
    expect(await landingAfterSignIn(invited, raidId)).toBe(raidAddress());
  });

  test("a raid that does not exist, or of another community, falls back to the community joined", async () => {
    const userId = await userIdOf("Quill");

    expect(
      await landingAfterSignIn({ userId, joinedSlug: SLUG }, UNKNOWN_RAID)
    ).toBe(`/c/${SLUG}`);
    // the invite was for another community than the raid's
    expect(
      await landingAfterSignIn({ userId, joinedSlug: "night-owls" }, raidId)
    ).toBe("/c/night-owls");
  });

  test("a raid invite whose code was replaced joins nothing and shows the start page", async () => {
    const turnedAway = await admitDiscordIdentity({
      discordId: "920000000000000003",
      displayName: "Old Link",
      timeZone: "UTC",
      invite: "a-code-that-was-replaced",
      adminDiscordIds: [],
    });

    expect(turnedAway.joinedSlug).toBeNull();
    expect(await landingAfterSignIn(turnedAway, raidId)).toBe("/");
  });
});
