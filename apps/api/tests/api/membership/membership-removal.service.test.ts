import { beforeAll, describe, expect, test } from "bun:test";
import {
  admitDiscordIdentity,
  removeMember,
} from "../../../src/api/membership";
import { and, db, eq, inArray, schema } from "../../helpers/db";
import { must } from "../../helpers/must";
import {
  arrayOf,
  call,
  numberField,
  objectField,
  objectOf,
  seedCommunityFixtures,
  statusOf,
  userIdOf,
  userRow,
} from "../communities/communities.test-helpers";
import {
  inviteCode as currentInviteCode,
  membership,
  sampleCommunity,
} from "../../helpers/sample";

const CALENDAR = "/api/calendar";

// Admission, removal, raids and roles: these run the community's members through the places they meet other features.

let quill = "";
let vexa = "";
let brakk = "";

beforeAll(async () => {
  ({ quill, vexa, brakk } = await seedCommunityFixtures());
});
describe("removing a member", () => {
  let quillId: string;
  let quillDiscord: string;
  let raidId: string;
  let past: string;

  beforeAll(async () => {
    // Quill is rostered (not benched) in one upcoming raid, so the drop-out service has someone to replace
    const quillRow = must(await userRow("Quill"), "Quill");

    quillId = quillRow.id;
    quillDiscord = quillRow.discordId;
    const [char] = await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.userId, quillId));
    const characterId = must(char, "Quill's character").id;
    const upcoming = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(inArray(schema.scheduledRaids.status, ["proposed", "confirmed"]));

    raidId = must(upcoming[0], "an upcoming raid").id;
    await db()
      .delete(schema.raidRoster)
      .where(
        and(
          eq(schema.raidRoster.raidId, raidId),
          eq(schema.raidRoster.characterId, characterId)
        )
      );
    await db().insert(schema.raidRoster).values({
      raidId,
      characterId,
      benched: false,
      pinned: null,
    });
    const [done] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.status, "done"));

    past = must(done, "a finished raid").id;
    await db()
      .insert(schema.attendanceRecords)
      .values({
        raidId: past,
        characterId,
        result: "attended",
        markedByUserId: null,
      })
      .onConflictDoNothing();
  });

  test("a leader cannot remove anyone; an admin cannot remove themselves", async () => {
    const q = await userIdOf("Quill");

    expect(
      await statusOf(
        "POST",
        `/api/admin/users/${encodeURIComponent(q)}/remove`,
        { token: vexa }
      )
    ).toBe(403);
    const b = await userIdOf("Brakk");

    expect(
      await statusOf(
        "POST",
        `/api/admin/users/${encodeURIComponent(b)}/remove`,
        { token: brakk }
      )
    ).toBe(409);
  });

  test("removing a member ends their sessions, takes them out of upcoming raids and keeps attendance", async () => {
    const res = await call(
      "POST",
      `/api/admin/users/${encodeURIComponent(quillId)}/remove`,
      {
        token: brakk,
      }
    );

    expect(res.status).toBe(200);
    expect(numberField(objectOf(res), "droppedFrom")).toBeGreaterThanOrEqual(1);

    // still a person on Raid Night, outside this community
    const session = await call("GET", "/api/session", { token: quill });

    expect(objectField(objectOf(session), "user").communityId).toBeNull();
    expect(await statusOf("GET", CALENDAR, { token: quill })).toBe(403);
    const [char] = await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.userId, quillId));
    const characterId = must(char, "Quill's character").id;
    const rows = await db()
      .select()
      .from(schema.raidRoster)
      .where(
        and(
          eq(schema.raidRoster.raidId, raidId),
          eq(schema.raidRoster.characterId, characterId)
        )
      );

    expect(rows.length).toBe(0);
    const drops = await db()
      .select()
      .from(schema.decisions)
      .where(
        and(
          eq(schema.decisions.raidId, raidId),
          eq(schema.decisions.kind, "drop")
        )
      );

    expect(drops.some((drop) => drop.subjectCharacterId === characterId)).toBe(
      true
    );
    const att = await db()
      .select()
      .from(schema.attendanceRecords)
      .where(
        and(
          eq(schema.attendanceRecords.raidId, past),
          eq(schema.attendanceRecords.characterId, characterId)
        )
      );

    expect(att.length).toBe(1);
    expect(
      await statusOf(
        "POST",
        `/api/admin/users/${encodeURIComponent(quillId)}/remove`,
        {
          token: brakk,
        }
      )
    ).toBe(404);
  });

  test("a removed member comes back only through the invite link, as a member", async () => {
    await admitDiscordIdentity({
      discordId: quillDiscord,
      displayName: "Quill",
      timeZone: "UTC",
      invite: null,
      adminDiscordIds: [],
    });
    const gone = must(await membership(quillId), "Quill's membership");

    expect(gone.removedAt).not.toBeNull();
    const back = await admitDiscordIdentity({
      discordId: quillDiscord,
      displayName: "Quill",
      timeZone: "UTC",
      invite: await currentInviteCode(),
      adminDiscordIds: [],
    });

    expect(back.joinedSlug).toBe("the-late-shift");
    const returned = must(await membership(quillId), "Quill's membership");

    expect(returned.removedAt).toBeNull();
    expect(returned.role).toBe("member");
  });
});

describe("last admin", () => {
  test("the only admin cannot be removed; the owner stays admin, and nobody changes their own role", async () => {
    const sample = must(await sampleCommunity(), "the sample community");
    const here = sample.id;
    const brakkId = await userIdOf("Brakk");
    const vexaId = await userIdOf("Vexa");
    const setRole = (userId: string, role: "admin" | "leader") =>
      db()
        .update(schema.memberships)
        .set({ role })
        .where(
          and(
            eq(schema.memberships.communityId, here),
            eq(schema.memberships.userId, userId)
          )
        );

    // only Brakk is admin here: the service refuses, whoever asks
    await expect(removeMember(here, vexaId, brakkId)).rejects.toThrow(
      "the owner cannot be removed"
    );
    // the only admin cannot be made a leader either
    expect(
      await statusOf(
        "POST",
        `/api/admin/users/${encodeURIComponent(brakkId)}/role`,
        {
          token: brakk,
          body: { role: "leader" },
        }
      )
    ).toBe(409);
    // with a second admin: the owner still cannot be removed or demoted, and nobody changes their own role
    await setRole(vexaId, "admin");
    expect(
      await statusOf(
        "POST",
        `/api/admin/users/${encodeURIComponent(brakkId)}/remove`,
        {
          token: vexa,
        }
      )
    ).toBe(409);
    expect(
      await statusOf(
        "POST",
        `/api/admin/users/${encodeURIComponent(brakkId)}/role`,
        {
          token: vexa,
          body: { role: "member" },
        }
      )
    ).toBe(409);
    expect(
      await statusOf(
        "POST",
        `/api/admin/users/${encodeURIComponent(vexaId)}/role`,
        {
          token: vexa,
          body: { role: "member" },
        }
      )
    ).toBe(409);
    const brakkMembership = must(
      await membership(brakkId),
      "Brakk's membership"
    );

    expect(brakkMembership.removedAt).toBeNull();
    expect(brakkMembership.role).toBe("admin");
    // the players list marks the viewer and the owner, so the app offers neither a role change nor removal
    const players = arrayOf(
      await call("GET", "/api/lead/players", { token: vexa })
    );

    expect(players.find((player) => player.userId === brakkId)).toMatchObject({
      you: false,
      owner: true,
    });
    expect(players.find((player) => player.userId === vexaId)).toMatchObject({
      you: true,
      owner: false,
    });
    // the owner can demote the other admin again
    expect(
      await statusOf(
        "POST",
        `/api/admin/users/${encodeURIComponent(vexaId)}/role`,
        {
          token: brakk,
          body: { role: "leader" },
        }
      )
    ).toBe(200);
  });
});
