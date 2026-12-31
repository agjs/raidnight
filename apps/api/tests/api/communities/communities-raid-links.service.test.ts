import { beforeAll, describe, expect, test } from "bun:test";
import { landingAfterSignIn } from "../../../src/api/auth/auth.service";
import {
  communitiesOf,
  createCommunity,
  replaceInvite,
} from "../../../src/api/communities";
import {
  admitDiscordIdentity,
  leaveCommunity,
  removeMember,
} from "../../../src/api/membership";
import { AUDIT_ACTIONS } from "../../../src/lib/audit-log";
import { createSession } from "../../../src/middleware/viewer";
import { and, db, eq, schema } from "../../helpers/db";
import { must } from "../../helpers/must";
import {
  call,
  objectOf,
  seedCommunityFixtures,
  statusOf,
  statusWithCommunity,
} from "./communities.test-helpers";

/*
 * A raid's own link is the invitation to its community. The community here is private (invite-only), with one raid
 * in each state: open, ended and cancelled.
 */
const UNKNOWN_RAID = "00000000-0000-4000-8000-000000000000";
const HOUR_MS = 60 * 60 * 1000;
const NOTHING = { valid: false, reason: "invalid", community: null };

let slug = "";
let communityId = "";
let adminId = "";
let openRaid = "";
let endedRaid = "";
let cancelledRaid = "";
let people = 0;

/** A person who has signed in and is in no community, with a session of their own. */
async function stranger(
  raidId: string | null = null,
  invite: string | null = null
) {
  people += 1;
  const admitted = await admitDiscordIdentity({
    discordId: `raid-link-${process.pid}-${people}`,
    displayName: `Raid Link ${people}`,
    timeZone: "UTC",
    invite,
    raidId,
    adminDiscordIds: [],
  });
  const session = await createSession(admitted.userId);

  return { ...admitted, token: session.token };
}

async function raidOf(
  raidKey: string,
  status: "confirmed" | "done" | "cancelled"
) {
  const [row] = await db()
    .insert(schema.scheduledRaids)
    .values({
      communityId,
      raidKey,
      startsAt: new Date(Date.now() + 48 * HOUR_MS),
      lengthHours: 3,
      status,
      leaderUserId: adminId,
    })
    .returning({ id: schema.scheduledRaids.id });

  return must(row, "the raid").id;
}

async function isMember(userId: string): Promise<boolean> {
  const mine = await communitiesOf(userId);

  return mine.some((community) => community.slug === slug);
}

const invitationPath = (raidId: string, named: string | null = slug) => {
  const query =
    named === null ? "" : `?${new URLSearchParams({ slug: named }).toString()}`;

  return `/api/raids/${encodeURIComponent(raidId)}/invitation${query}`;
};

const joinPath = (raidId: string) =>
  `/api/raids/${encodeURIComponent(raidId)}/join`;

const raidAddress = (raidId: string) =>
  `/c/${encodeURIComponent(slug)}/raid/${encodeURIComponent(raidId)}`;

/** The audit rows of a person's joins; the write is not awaited by the join, so it is waited for here. */
async function joinsOf(userId: string, tries = 20) {
  const rows = await db()
    .select()
    .from(schema.auditLog)
    .where(
      and(
        eq(schema.auditLog.userId, userId),
        eq(schema.auditLog.action, AUDIT_ACTIONS.MEMBERSHIP_JOINED)
      )
    );

  if (rows.length > 0 || tries === 0) {
    return rows;
  }

  await Bun.sleep(25);

  return joinsOf(userId, tries - 1);
}

beforeAll(async () => {
  const { raidKey } = await seedCommunityFixtures();
  const admin = await stranger();

  adminId = admin.userId;
  const made = await createCommunity(adminId, `Private Owls ${process.pid}`);

  slug = made.slug;
  communityId = made.id;
  openRaid = await raidOf(raidKey, "confirmed");
  endedRaid = await raidOf(raidKey, "done");
  cancelledRaid = await raidOf(raidKey, "cancelled");
});

describe("the invitation a raid link shows", () => {
  test("an open raid's link shows the community to a signed-in person who is not in it", async () => {
    const { token } = await stranger();
    const shown = await call("GET", invitationPath(openRaid), { token });

    expect(shown.status).toBe(200);
    expect(shown.body).toMatchObject({
      valid: true,
      reason: null,
      community: {
        name: `Private Owls ${process.pid}`,
        slug,
        members: 1,
        about: null,
      },
    });
    // the bot's link carries no community
    expect(
      objectOf(await call("GET", invitationPath(openRaid, null), { token }))
        .valid
    ).toBe(true);
  });

  test("an ended raid, a cancelled raid, an unknown raid and a wrong community show nothing", async () => {
    const { token } = await stranger();

    for (const path of [
      invitationPath(endedRaid),
      invitationPath(cancelledRaid),
      invitationPath(UNKNOWN_RAID),
      invitationPath(openRaid, "the-late-shift"),
    ]) {
      const shown = await call("GET", path, { token });

      expect(shown.body).toEqual(NOTHING);
    }

    expect(
      await statusOf("GET", "/api/raids/not-a-raid/invitation", { token })
    ).toBe(422);
  });

  test("nobody signed out is shown anything", async () => {
    expect(await statusOf("GET", invitationPath(openRaid))).toBe(401);
    expect(await statusOf("POST", joinPath(openRaid))).toBe(401);
  });

  test("a closed community's raid shows nothing", async () => {
    await db()
      .update(schema.communities)
      .set({ closedAt: new Date() })
      .where(eq(schema.communities.id, communityId));
    const { token } = await stranger();
    const shown = await call("GET", invitationPath(openRaid), { token });

    await db()
      .update(schema.communities)
      .set({ closedAt: null })
      .where(eq(schema.communities.id, communityId));
    expect(shown.body).toEqual(NOTHING);
  });
});

describe("joining by a raid link", () => {
  test("one press joins the private community as a member, and the audit log says by which raid", async () => {
    const { userId, token } = await stranger();
    const joined = await call("POST", joinPath(openRaid), {
      token,
      body: { slug },
    });

    expect(joined.body).toEqual({ slug, joined: true });
    expect(await isMember(userId)).toBe(true);
    expect(
      await landingAfterSignIn({ userId, joinedSlug: null }, openRaid)
    ).toBe(raidAddress(openRaid));
    const [row] = await joinsOf(userId);

    expect(must(row, "the audit row")).toMatchObject({
      communityId,
      resource: `raid:${openRaid}`,
      metadata: { by: "raid_link", raidId: openRaid, cameBack: false },
    });
  });

  test("an invite link's join is recorded as an invite", async () => {
    const invite = await replaceInvite(communityId);
    const { userId } = await stranger(null, invite.inviteCode);
    const [row] = await joinsOf(userId);

    expect(must(row, "the audit row")).toMatchObject({
      communityId,
      resource: null,
      metadata: { by: "invite", cameBack: false },
    });
  });

  test("an ended, cancelled or unknown raid, or the wrong community, joins nobody", async () => {
    const { userId, token } = await stranger();

    for (const [raidId, named] of [
      [endedRaid, slug],
      [cancelledRaid, slug],
      [UNKNOWN_RAID, slug],
      [openRaid, "the-late-shift"],
    ] as const) {
      expect(
        await statusOf("POST", joinPath(raidId), {
          token,
          body: { slug: named },
        })
      ).toBe(404);
    }

    expect(await isMember(userId)).toBe(false);
    expect(await joinsOf(userId, 2)).toEqual([]);
  });

  test("someone who is a member already stays as they are", async () => {
    const { userId, token } = await stranger(openRaid);
    const again = await call("POST", joinPath(openRaid), { token });

    expect(again.body).toEqual({ slug, joined: false });
    expect(await joinsOf(userId)).toHaveLength(1);
  });

  test("a removed member is not let back in by a raid link, only by the invite link", async () => {
    const removed = await stranger(openRaid);

    await removeMember(communityId, adminId, removed.userId);
    const shown = await call("GET", invitationPath(openRaid), {
      token: removed.token,
    });

    expect(shown.body).toEqual(NOTHING);
    expect(
      await statusOf("POST", joinPath(openRaid), {
        token: removed.token,
      })
    ).toBe(404);
    expect(await isMember(removed.userId)).toBe(false);
    // signing in again from the raid link joins nothing either, and ends on the start page
    const back = await admitDiscordIdentity({
      discordId: `raid-link-${process.pid}-${people}`,
      displayName: "Removed",
      timeZone: "UTC",
      invite: null,
      raidId: openRaid,
      adminDiscordIds: [],
    });

    expect(back.joinedSlug).toBeNull();
    expect(await landingAfterSignIn(back, openRaid)).toBe("/");
    const invite = await replaceInvite(communityId);
    const invited = await call(
      "POST",
      `/api/join/${encodeURIComponent(invite.inviteCode)}`,
      {
        token: removed.token,
      }
    );

    expect(invited.body).toEqual({ slug, joined: true });
  });

  test("a member who left is not let back in by a raid link either", async () => {
    const left = await stranger(openRaid);

    await leaveCommunity(communityId, left.userId);
    expect(
      await statusOf("POST", joinPath(openRaid), {
        token: left.token,
      })
    ).toBe(404);
  });
});

describe("a sign-in started from a raid link", () => {
  test("joins the raid's community on the way and lands on the raid", async () => {
    const admitted = await stranger(openRaid);

    expect(admitted.joinedSlug).toBe(slug);
    expect(await landingAfterSignIn(admitted, openRaid)).toBe(
      raidAddress(openRaid)
    );
  });

  test("an ended, cancelled or unknown raid joins nothing and ends on the start page", async () => {
    for (const raidId of [endedRaid, cancelledRaid, UNKNOWN_RAID]) {
      const admitted = await stranger(raidId);

      expect(admitted.joinedSlug).toBeNull();
      expect(await landingAfterSignIn(admitted, raidId)).toBe("/");
    }
  });

  test("a member signing in from an ended raid's link still lands on it", async () => {
    const member = await stranger(openRaid);
    const again = await stranger(endedRaid);

    expect(again.joinedSlug).toBeNull();
    expect(
      await landingAfterSignIn(
        { userId: member.userId, joinedSlug: null },
        endedRaid
      )
    ).toBe(raidAddress(endedRaid));
  });

  test("an invite that works comes first; one that does not leaves the raid link to join", async () => {
    const stale = await stranger(openRaid, "a-code-that-was-replaced");

    expect(stale.joinedSlug).toBe(slug);
    const [row] = await joinsOf(stale.userId);

    expect(must(row, "the audit row").metadata).toMatchObject({
      by: "raid_link",
    });
  });
});

describe("privacy of a private community", () => {
  test("without a valid raid link a person who is not a member still gets nothing", async () => {
    const { token } = await stranger();

    expect(
      await statusOf("GET", `/api/communities/${encodeURIComponent(slug)}`, {
        token,
      })
    ).toBe(404);
    expect(
      await statusOf(
        "GET",
        `/api/raids/${encodeURIComponent(openRaid)}/where`,
        { token }
      )
    ).toBe(404);
    expect(
      await statusWithCommunity(
        token,
        slug,
        `/api/raids/${encodeURIComponent(openRaid)}`
      )
    ).toBeGreaterThanOrEqual(400);
    expect(
      await statusWithCommunity(token, slug, "/api/community/rules")
    ).toBeGreaterThanOrEqual(400);
    const listed = await call("GET", "/api/communities", { token });

    expect(JSON.stringify(listed.body)).not.toContain(slug);
  });
});
