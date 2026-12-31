import { beforeAll, describe, expect, test } from "bun:test";
import { communitiesOf } from "../../../src/api/communities";
import { admitDiscordIdentity } from "../../../src/api/membership";
import { db, eq, schema } from "../../helpers/db";
import { must } from "../../helpers/must";
import { seedCommunityFixtures } from "../communities/communities.test-helpers";
import {
  inviteCode as currentInviteCode,
  membership,
} from "../../helpers/sample";

// Admission, removal, raids and roles: these run the community's members through the places they meet other features.

beforeAll(async () => {
  await seedCommunityFixtures();
});
describe("admission at sign-in", () => {
  const newDiscord = (n: number) =>
    `9100000000000${String(n).padStart(3, "0")}`;

  test("anyone may sign in: without an invite they are a person with no community", async () => {
    const res = await admitDiscordIdentity({
      discordId: newDiscord(1),
      displayName: "Stranger",
      timeZone: "UTC",
      invite: null,
      adminDiscordIds: [],
    });

    expect(res.created).toBe(true);
    expect(res.joinedSlug).toBeNull();
    expect(await communitiesOf(res.userId)).toEqual([]);
    const wrong = await admitDiscordIdentity({
      discordId: newDiscord(1),
      displayName: "Stranger",
      timeZone: "UTC",
      invite: "wrong",
      adminDiscordIds: [],
    });

    expect(wrong).toMatchObject({ created: false, joinedSlug: null });
  });

  test("a sign-in through the invite link joins that community as a member", async () => {
    const code = await currentInviteCode();
    const res = await admitDiscordIdentity({
      discordId: newDiscord(2),
      displayName: "Invited",
      timeZone: "Europe/Copenhagen",
      invite: code,
      adminDiscordIds: [],
    });

    expect(res.joinedSlug).toBe("the-late-shift");
    const member = must(await membership(res.userId), "the membership");

    expect(member.role).toBe("member");
    const [row] = await db()
      .select()
      .from(schema.users)
      .where(eq(schema.users.discordId, newDiscord(2)));

    // server time: the browser's zone is not kept; the clock is Europe's until a character says otherwise
    expect(must(row, "the invited user").timeZone).toBe("Europe/Paris");
  });

  test("an existing user signs in again and keeps their name up to date", async () => {
    await admitDiscordIdentity({
      discordId: newDiscord(2),
      displayName: "Invited Renamed",
      timeZone: "UTC",
      invite: null,
      adminDiscordIds: [],
    });
    const [row] = await db()
      .select()
      .from(schema.users)
      .where(eq(schema.users.discordId, newDiscord(2)));
    const invited = must(row, "the invited user");

    expect(invited.displayName).toBe("Invited Renamed");

    const invitedCommunities = await communitiesOf(invited.id);

    expect(invitedCommunities.length).toBe(1);
  });

  test("a Discord id in ADMIN_DISCORD_IDS is the platform's owner, not an admin of any community", async () => {
    const res = await admitDiscordIdentity({
      discordId: newDiscord(3),
      displayName: "First",
      timeZone: "UTC",
      invite: null,
      adminDiscordIds: [newDiscord(3)],
    });
    const [row] = await db()
      .select()
      .from(schema.users)
      .where(eq(schema.users.discordId, newDiscord(3)));

    expect(must(row, "the owner").platformOwner).toBe(true);
    expect(await membership(res.userId)).toBeNull();
    // taken off the list, the flag goes on the next sign-in
    await admitDiscordIdentity({
      discordId: newDiscord(3),
      displayName: "First",
      timeZone: "UTC",
      invite: null,
      adminDiscordIds: [],
    });
    const [again] = await db()
      .select()
      .from(schema.users)
      .where(eq(schema.users.discordId, newDiscord(3)));

    expect(must(again, "the owner").platformOwner).toBe(false);
  });
});
