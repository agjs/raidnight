import { beforeAll, describe, expect, test } from "bun:test";
import { syncCommunityChannels } from "../../../src/bot/channels/channels";
import { siteLinks } from "../../../src/bot/core/links";
import { type IGuildChannels } from "../../../src/clients/discord/discord-channels.types";
import { TransportError } from "../../../src/clients/discord/discord-transport";
import { requireFirst } from "../../../src/lib/collections/require";
import { seedCommunityFixtures } from "../../api/communities/communities.test-helpers";
import { and, db, eq, schema } from "../../helpers/db";
import { must } from "../../helpers/must";

const NOW = Date.UTC(2026, 11, 28, 11);
const DAY = 86_400_000;

let counter = 0;

/** A recording stand-in for Discord. `away` are players Discord does not know in the server. */
function fakeDiscord(away: string[] = []) {
  const said: string[] = [];
  const added: string[] = [];
  const removed: string[] = [];
  const names: string[] = [];
  let ids = 0;
  const discord: IGuildChannels = {
    createRole: (name) => {
      names.push(`role:${name}`);
      ids += 1;

      return Promise.resolve(`role-${process.pid}-${counter}-${ids}`);
    },
    createChannel: (name, roleId) => {
      names.push(`channel:${name}:${roleId}`);
      ids += 1;

      return Promise.resolve(`channel-${process.pid}-${counter}-${ids}`);
    },
    addRole: (discordUserId, roleId) => {
      if (away.includes(discordUserId)) {
        return Promise.resolve(false);
      }

      added.push(`${discordUserId}:${roleId}`);

      return Promise.resolve(true);
    },
    removeRole: (discordUserId, roleId) => {
      removed.push(`${discordUserId}:${roleId}`);

      return Promise.resolve();
    },
    say: (channelId, content) => {
      said.push(`${channelId}:${content}`);

      return Promise.resolve();
    },
  };

  return { discord, said, added, removed, names };
}

async function newPlayer(inServer = true) {
  counter += 1;
  const discordId = `chan-${process.pid}-${counter}`;
  const user = requireFirst(
    await db()
      .insert(schema.users)
      .values({
        discordId,
        displayName: `Channel ${counter}`,
        homeServerJoinedAt: inServer ? new Date(NOW - DAY) : null,
      })
      .returning({ id: schema.users.id }),
    "user"
  );

  return { id: user.id, discordId };
}

async function newCommunity(ownerId: string) {
  counter += 1;
  const slug = `chan-${process.pid}-${counter}`;
  const community = requireFirst(
    await db()
      .insert(schema.communities)
      .values({
        slug,
        name: `Channel Test ${counter}`,
        createdByUserId: ownerId,
        inviteCode: `invite-${slug}`,
      })
      .returning({ id: schema.communities.id }),
    "community"
  );

  return { id: community.id, slug, name: `Channel Test ${counter}` };
}

async function join(communityId: string, userId: string, joinedAt = NOW) {
  await db()
    .insert(schema.memberships)
    .values({ communityId, userId, joinedAt: new Date(joinedAt) });
}

/** The community's role and channel in Discord, as text: "" while it has none. */
async function discordOf(id: string) {
  const [row] = await db()
    .select({
      roleId: schema.communities.discordRoleId,
      channelId: schema.communities.discordChannelId,
    })
    .from(schema.communities)
    .where(eq(schema.communities.id, id));
  const found = must(row, "the community");

  return { roleId: found.roleId ?? "", channelId: found.channelId ?? "" };
}

function byText(left: string, right: string): number {
  return left.localeCompare(right);
}

async function grantedAt(communityId: string, userId: string) {
  const [row] = await db()
    .select({ at: schema.memberships.channelGrantedAt })
    .from(schema.memberships)
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        eq(schema.memberships.userId, userId)
      )
    );

  return must(row, "the membership").at;
}

beforeAll(async () => {
  await seedCommunityFixtures();

  // the sample communities get their channels first, so each test below sees only its own
  for (let run = 0; run < 20; run += 1) {
    const done = await syncCommunityChannels(fakeDiscord().discord, NOW);

    if (done.made + done.granted + done.revoked + done.posted === 0) {
      break;
    }
  }
});

describe("a community's private channel in the home server", () => {
  test("a new community gets a role and a channel, its member is let in and welcomed", async () => {
    const owner = await newPlayer();
    const community = await newCommunity(owner.id);

    await join(community.id, owner.id);
    const fake = fakeDiscord();
    const done = await syncCommunityChannels(fake.discord, NOW);
    const row = await discordOf(community.id);

    expect(done).toEqual({ made: 1, granted: 1, revoked: 0, posted: 0 });
    expect(fake.names).toEqual([
      `role:${community.name}`,
      `channel:${community.slug}:${row.roleId}`,
    ]);
    expect(fake.added).toEqual([`${owner.discordId}:${row.roleId}`]);
    expect(fake.said).toEqual([
      `${row.channelId}:Welcome, <@${owner.discordId}>.`,
    ]);
    const at = await grantedAt(community.id, owner.id);

    expect(at?.getTime()).toBe(NOW);

    // the next run finds nothing to do
    const again = fakeDiscord();

    expect(await syncCommunityChannels(again.discord, NOW)).toEqual({
      made: 0,
      granted: 0,
      revoked: 0,
      posted: 0,
    });
    expect(again.names).toEqual([]);
  });

  test("a member of long standing is let in without a welcome line", async () => {
    const owner = await newPlayer();
    const community = await newCommunity(owner.id);

    await join(community.id, owner.id, NOW - 30 * DAY);
    const fake = fakeDiscord();

    await syncCommunityChannels(fake.discord, NOW);
    expect(fake.added.length).toBe(1);
    expect(fake.said).toEqual([]);
  });

  test("a player who is not in the server waits, and is let in once they are", async () => {
    const owner = await newPlayer();
    const late = await newPlayer(false);
    const unknown = await newPlayer();
    const community = await newCommunity(owner.id);

    await join(community.id, owner.id);
    await join(community.id, late.id);
    await join(community.id, unknown.id);
    const first = fakeDiscord([unknown.discordId]);

    await syncCommunityChannels(first.discord, NOW);
    // `late` never signed in to the server, so Discord is not asked; `unknown` left it, so Discord says no
    expect(first.added.length).toBe(1);
    expect(await grantedAt(community.id, late.id)).toBeNull();
    expect(await grantedAt(community.id, unknown.id)).toBeNull();

    await db()
      .update(schema.users)
      .set({ homeServerJoinedAt: new Date(NOW) })
      .where(eq(schema.users.id, late.id));
    const second = fakeDiscord();

    await syncCommunityChannels(second.discord, NOW);
    expect(
      second.added.map((entry) => entry.split(":")[0] ?? "").sort(byText)
    ).toEqual([late.discordId, unknown.discordId].sort(byText));
  });

  test("whoever leaves or is removed loses the role", async () => {
    const owner = await newPlayer();
    const leaver = await newPlayer();
    const community = await newCommunity(owner.id);

    await join(community.id, owner.id);
    await join(community.id, leaver.id);
    await syncCommunityChannels(fakeDiscord().discord, NOW);
    await db()
      .update(schema.memberships)
      .set({ removedAt: new Date(NOW) })
      .where(
        and(
          eq(schema.memberships.communityId, community.id),
          eq(schema.memberships.userId, leaver.id)
        )
      );
    const fake = fakeDiscord();
    const done = await syncCommunityChannels(fake.discord, NOW);
    const row = await discordOf(community.id);

    expect(done).toEqual({ made: 0, granted: 0, revoked: 1, posted: 0 });
    expect(fake.removed).toEqual([`${leaver.discordId}:${row.roleId}`]);
    expect(await grantedAt(community.id, leaver.id)).toBeNull();
    expect(await grantedAt(community.id, owner.id)).not.toBeNull();
  });

  test("a closed community keeps its channel, and nobody sees it", async () => {
    const owner = await newPlayer();
    const community = await newCommunity(owner.id);

    await join(community.id, owner.id);
    await syncCommunityChannels(fakeDiscord().discord, NOW);
    const before = await discordOf(community.id);

    await db()
      .update(schema.communities)
      .set({ closedAt: new Date(NOW) })
      .where(eq(schema.communities.id, community.id));
    const fake = fakeDiscord();

    expect(await syncCommunityChannels(fake.discord, NOW)).toEqual({
      made: 0,
      granted: 0,
      revoked: 1,
      posted: 0,
    });
    const after = await discordOf(community.id);

    expect(after.channelId).toBe(before.channelId);
    expect(after.channelId).not.toBe("");
  });

  test("a closed community that never had a channel gets none", async () => {
    const owner = await newPlayer();
    const community = await newCommunity(owner.id);

    await db()
      .update(schema.communities)
      .set({ closedAt: new Date(NOW) })
      .where(eq(schema.communities.id, community.id));
    const fake = fakeDiscord();

    await syncCommunityChannels(fake.discord, NOW);
    expect(fake.names).toEqual([]);
  });

  test("a coming raid is posted once, on its leader's server clock, and pings nobody", async () => {
    const owner = await newPlayer();
    const community = await newCommunity(owner.id);

    await db()
      .update(schema.users)
      .set({ timeZone: "Europe/Paris" })
      .where(eq(schema.users.id, owner.id));
    await syncCommunityChannels(fakeDiscord().discord, NOW);
    const raids = await db()
      .insert(schema.scheduledRaids)
      .values(
        [
          { status: "confirmed" as const, startsAt: NOW + 3 * DAY },
          // neither a raid that is over nor a cancelled one is news
          { status: "done" as const, startsAt: NOW - DAY },
          { status: "cancelled" as const, startsAt: NOW + 4 * DAY },
          // a later night still asking the players of the night before waits its turn
          {
            status: "confirmed" as const,
            startsAt: NOW + 5 * DAY,
            firstAskUntil: new Date(NOW + DAY),
          },
        ].map((raid) => ({
          firstAskUntil: "firstAskUntil" in raid ? raid.firstAskUntil : null,
          communityId: community.id,
          raidKey: "hyjal-summit",
          startsAt: new Date(raid.startsAt),
          lengthHours: 3,
          status: raid.status,
          leaderUserId: owner.id,
        }))
      )
      .returning({ id: schema.scheduledRaids.id });
    const coming = must(raids[0], "the coming raid");
    const row = await discordOf(community.id);
    const fake = fakeDiscord();
    const done = await syncCommunityChannels(
      fake.discord,
      NOW,
      "https://site.test"
    );

    expect(done.posted).toBe(1);
    expect(fake.said.length).toBe(1);
    expect(fake.said[0]).toContain(`${row.channelId}:**`);
    expect(fake.said[0]).toContain("Thursday 31 December, 12:00 server time");
    expect(fake.said[0]).toContain(
      siteLinks.raid("https://site.test", coming.id)
    );

    const again = fakeDiscord();
    const second = await syncCommunityChannels(again.discord, NOW);

    expect(second.posted).toBe(0);
    expect(again.said).toEqual([]);
    const later = await syncCommunityChannels(fakeDiscord().discord, NOW + DAY);

    expect(later.posted).toBe(1);
  });

  test("when Discord refuses the channel, the role is kept and the next run makes only the channel", async () => {
    const owner = await newPlayer();
    const community = await newCommunity(owner.id);
    const refusing = fakeDiscord();

    refusing.discord.createChannel = () =>
      Promise.reject(new TransportError(403, 50013, "no permission"));
    const refused = await syncCommunityChannels(refusing.discord, NOW);
    const half = await discordOf(community.id);

    expect(refused.made).toBe(0);
    expect(half.roleId).not.toBe("");
    expect(half.channelId).toBe("");

    const fake = fakeDiscord();
    const done = await syncCommunityChannels(fake.discord, NOW);

    expect(done.made).toBe(1);
    expect(fake.names).toEqual([`channel:${community.slug}:${half.roleId}`]);
  });
});
