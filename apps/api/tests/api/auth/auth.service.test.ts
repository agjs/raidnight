import { beforeAll, describe, expect, test } from "bun:test";
import { type JoinFailure } from "../../../src/lib/reach/reach.types";
import {
  landingAfterSignIn,
  signInWithDiscord,
} from "../../../src/api/auth/auth.service";
import { createSession } from "../../../src/middleware/viewer";
import { bodyOf, callAt } from "../../clients/http-fakes";
import {
  ACCESS_TOKEN,
  added,
  alreadyMember,
  fakeDiscord,
  HOME,
  NOW,
  playerRow,
  refusedWith,
} from "../reach/reach.test-helpers";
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

  test("a sign-in that joined nothing is not told where the raid is", async () => {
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

describe("a member sent to Discord from a page of the site", () => {
  test("comes back to that page, and an invite still wins", async () => {
    const userId = await userIdOf("Quill");

    expect(
      await landingAfterSignIn(
        { userId, joinedSlug: null },
        null,
        `/c/${SLUG}/calendar`
      )
    ).toBe(`/c/${SLUG}/calendar`);
    expect(
      await landingAfterSignIn({ userId, joinedSlug: SLUG }, null, "/me")
    ).toBe(`/c/${SLUG}`);
    // the query string of the page comes back with it
    expect(
      await landingAfterSignIn(
        { userId, joinedSlug: null },
        null,
        `/c/${SLUG}/me/times?week=2026-12-28`
      )
    ).toBe(`/c/${SLUG}/me/times?week=2026-12-28`);
  });
});

const CARRIED = { timeZone: "UTC", invite: null, raidId: null };

let signIns = 0;

/** One sign-in through a Discord of the test's own, by a Discord account nobody has used before. */
async function signIn(
  addMember: () => Response | Promise<Response>,
  home: typeof HOME | null = HOME
) {
  signIns += 1;
  const discordId = `sign-in-${process.pid}-${signIns}`;
  const discord = fakeDiscord(discordId, addMember);
  const admitted = await signInWithDiscord("the-code", CARRIED, {
    fetchFn: discord.fetch,
    home,
    now: () => NOW,
  });

  return {
    discordId,
    discord,
    admitted,
    row: await playerRow(admitted.userId),
  };
}

describe("signing in with a home Discord server", () => {
  test("adds the player with the token of this sign-in, after the code is traded and the player read", async () => {
    const { discordId, discord, admitted, row } = await signIn(added);

    expect(admitted.created).toBe(true);
    expect(discord.calls.map((call) => call.url)).toEqual([
      "https://discord.com/api/oauth2/token",
      "https://discord.com/api/users/@me",
      `https://discord.com/api/v10/guilds/900/members/${encodeURIComponent(discordId)}`,
    ]);
    expect(JSON.parse(bodyOf(callAt(discord.calls, 2)))).toEqual({
      access_token: ACCESS_TOKEN,
    });
    expect(row.homeServerJoinedAt?.getTime()).toBe(NOW);
    expect(JSON.stringify(row)).not.toContain(ACCESS_TOKEN);
  });

  test("a player who was in the server already is confirmed in it", async () => {
    const { row } = await signIn(alreadyMember);

    expect(row.homeServerJoinedAt?.getTime()).toBe(NOW);
    expect(row.homeServerError).toBeNull();
  });

  test("no failure to add the player stops the sign-in: they get a session and the reason is kept", async () => {
    const failures: [() => Response | Promise<Response>, JoinFailure][] = [
      [refusedWith(400, 30_001), "server-limit"],
      [refusedWith(403, 40_007), "banned"],
      [refusedWith(403, 50_013), "bot-permission"],
      [refusedWith(403, 50_026), "grant-refused"],
      [refusedWith(500, 0), "discord-down"],
      [() => Promise.reject(new Error("timed out")), "discord-down"],
    ];

    for (const [addMember, reason] of failures) {
      const { admitted, row } = await signIn(addMember);
      const session = await createSession(admitted.userId);

      expect(session.token.length).toBeGreaterThan(20);
      expect(row.homeServerJoinedAt).toBeNull();
      expect(row.homeServerError).toBe(reason);
    }
  });

  test("without a home server Discord is asked for the player only, and nothing is recorded", async () => {
    const { discord, row } = await signIn(added, null);

    expect(discord.calls.length).toBe(2);
    expect(row.homeServerJoinedAt).toBeNull();
    expect(row.homeServerError).toBeNull();
  });
});
