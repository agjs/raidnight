import { beforeAll, describe, expect, test } from "bun:test";
import { treaty } from "@elysiajs/eden";
import { characterRows } from "../../../src/api/raids";
import { finishDrop } from "../../../src/api/standing";
import {
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { app } from "../../../src/config/app";
import { requireAt } from "../../../src/lib/collections/require";
import { must } from "../../helpers/must";
import { sampleCommunity } from "../../helpers/sample";

const api = treaty(app);

/** The status an Eden call answered with, for the refusals a test checks. */
async function statusOf(call: Promise<{ status: number }>): Promise<number> {
  const response = await call;

  return response.status;
}

function signedInAs(token: string) {
  return { headers: { cookie: `rp_session=${token}` } };
}

async function userIdOf(name: string): Promise<string> {
  const [row] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));

  return must(row, "row").id;
}

async function tokenFor(name: string): Promise<string> {
  const res = await app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: await userIdOf(name) }),
    })
  );

  return requireAt(
    must(
      /rp_session=([^;]+)/.exec(res.headers.get("set-cookie") ?? ""),
      "the session cookie"
    ),
    1,
    "the session id"
  );
}

/** The id of a raid on the calendar, by its raid key and status. */
async function raidIdOf(
  token: string,
  key: string,
  status: string
): Promise<string> {
  const { data } = await api.api.calendar.get(signedInAs(token));

  return must(
    data?.find((raid) => raid.key === key && raid.status === status),
    `the ${key} raid`
  ).raidId;
}

let quill: string, vexa: string;
let hyjal: string, barrow: string;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
  vexa = await tokenFor("Vexa");
  hyjal = await raidIdOf(quill, "hyjal-summit", "proposed");
  barrow = await raidIdOf(quill, "barrow-deeps", "confirmed");
});

describe("a raid page", () => {
  test("Barrow Deeps detail: nine bosses, line-up by role, Quill's own plan", async () => {
    const r = await api.api.raids({ id: barrow }).get(signedInAs(quill));

    expect(r.status).toBe(200);
    expect(r.data?.bosses).toHaveLength(9);
    expect(r.data?.raid.name).toBe("The Barrow Deeps");
    const first = must(r.data?.bosses[0], "the first boss");

    expect(first.lineup.tank.length).toBe(2);
    expect(first.needs.damage).toBe(6);
    // Quill's plan string "RRR-RRRRR": ranged on boss 1, sits boss 4
    expect(r.data?.me?.plan[1]?.role).toBe("ranged");
    expect(r.data?.me?.plan[4]?.role).toBe("out");
    expect(r.data?.me?.standing).toBe("in");
    expect(
      must(r.data?.bosses[4], "the fifth boss").changes.length
    ).toBeGreaterThan(0);
    expect(r.data?.requests.map((x) => x.from)).toContain("Hollow");
  });

  test("Onyxia's Lair says how far the viewer is in its entry quests; Barrow Deeps asks for none", async () => {
    const onyxia = await raidIdOf(quill, "onyxias-lair", "confirmed");
    const page = await api.api.raids({ id: onyxia }).get(signedInAs(quill));
    const open = await api.api.raids({ id: barrow }).get(signedInAs(quill));

    expect(page.data?.me?.entry).toMatchObject({
      name: "Drakefire Amulet",
      progress: { finished: false, questsDone: 11, questsTotal: 14 },
    });
    expect(open.data?.me?.entry).toBeNull();
  });

  test("only a leader is told which signed-up players cannot enter yet, and never for a raid that asks for nothing", async () => {
    const onyxia = await raidIdOf(quill, "onyxias-lair", "confirmed");
    const asMember = await api.api.raids({ id: onyxia }).get(signedInAs(quill));
    const asLeader = await api.api.raids({ id: onyxia }).get(signedInAs(vexa));
    const open = await api.api.raids({ id: barrow }).get(signedInAs(vexa));
    const waiting = asLeader.data?.entryWaiting ?? [];

    expect(asMember.data?.entryWaiting).toEqual([]);
    expect(open.data?.entryWaiting).toEqual([]);
    expect(waiting.length).toBeGreaterThan(0);
    // Quill is three quests short in the sample: on the list, as someone whose quests were read
    expect(waiting.find((player) => player.name === "Quill")?.read).toBe(true);
  });

  test("each boss carries its in-game groups with their buffs, and the raid's side of them", async () => {
    const page = await api.api.raids({ id: hyjal }).get(signedInAs(quill));
    const boss = must(page.data?.bosses[0], "the first boss");
    const seated = boss.groups.flatMap((group) =>
      group.members.map((member) => member.id)
    );

    expect(boss.groups.length).toBeGreaterThan(1);
    expect(boss.groups.every((group) => group.members.length <= 5)).toBe(true);

    for (const group of boss.groups) {
      const ids = group.members.map((member) => member.id);

      // an effect of a party is run by one of its members, for its members
      for (const effect of group.effects) {
        expect(ids).toContain(effect.provider);
        expect(effect.gains.every((id) => ids.includes(id))).toBe(true);
      }
    }

    expect(
      boss.groups.flatMap((group) => group.effects).length
    ).toBeGreaterThan(0);
    expect(boss.buffs.covered.length).toBeGreaterThan(0);
    expect(
      boss.buffs.covered.every((effect) => seated.includes(effect.provider))
    ).toBe(true);
    expect(
      boss.buffs.assignments.every((entry) => seated.includes(entry.player))
    ).toBe(true);
  });

  test("the raid is refused for an unknown id", async () => {
    expect(
      await statusOf(
        api.api
          .raids({ id: "00000000-0000-4000-8000-000000000000" })
          .get(signedInAs(quill))
      )
    ).toBe(404);
  });

  test("standing: out, then back in", async () => {
    const out = await api.api
      .raids({ id: hyjal })
      .standing.post({ answer: "out" }, signedInAs(quill));

    expect(out.status).toBe(200);
    expect(out.data?.lateCancel).toBe(false);
    const back = await api.api
      .raids({ id: hyjal })
      .standing.post({ answer: "in" }, signedInAs(quill));

    expect(back.data?.standing).toBe("in");
  });

  test("a boss request: only for a boss you sit; a leader decides; members cannot", async () => {
    const quillId = await userIdOf("Quill");

    expect(quillId).toMatch(/^[0-9a-f-]{36}$/);
    const inBoss = await api.api
      .raids({ id: barrow })
      .requests.post({ bossPosition: 1 }, signedInAs(quill));

    expect(inBoss.status).toBe(409);
    const req = await api.api
      .raids({ id: barrow })
      .requests.post({ bossPosition: 4 }, signedInAs(quill));

    expect(req.status).toBe(200);
    const requestId = must(req.data?.id, "the request");

    expect(
      await statusOf(
        api.api
          .raids({ id: barrow })
          .requests.post({ bossPosition: 4 }, signedInAs(quill))
      )
    ).toBe(409);
    expect(
      await statusOf(
        api.api
          .requests({ id: requestId })
          .decision.post({ approve: true }, signedInAs(quill))
      )
    ).toBe(403);
    const ok = await api.api
      .requests({ id: requestId })
      .decision.post({ approve: true }, signedInAs(vexa));

    expect(ok.data?.status).toBe("approved");
    const detail = await api.api.raids({ id: barrow }).get(signedInAs(quill));

    expect(detail.data?.me?.plan[4]?.role).toBe("ranged");
  });

  test("out inside 12 hours is recorded as a late cancel with a decision", async () => {
    const community = must(
      await sampleCommunity(),
      "(await sampleCommunity())"
    );
    const soon = await db()
      .insert(schema.scheduledRaids)
      .values({
        communityId: community.id,
        raidKey: "barrow-deeps",
        startsAt: new Date(Date.now() + 2 * 3600_000),
        lengthHours: 3,
        status: "confirmed",
        leaderUserId: await userIdOf("Brakk"),
        options: 1,
        settledAt: new Date(),
      })
      .returning({ id: schema.scheduledRaids.id });
    const soonId = must(soon[0], "soon[0]").id;

    // a sample raid can fall at this hour, and a yes to two raids at once is refused: Quill is out of the others
    await db()
      .update(schema.raidAnswers)
      .set({ answer: "out" })
      .where(eq(schema.raidAnswers.userId, await userIdOf("Quill")));
    // a no from someone who never said yes breaks no commitment
    const first = await api.api
      .raids({ id: soonId })
      .standing.post({ answer: "out" }, signedInAs(quill));

    expect(first.data?.lateCancel).toBe(false);
    expect(
      await statusOf(
        api.api
          .raids({ id: soonId })
          .standing.post({ answer: "in" }, signedInAs(quill))
      )
    ).toBe(200);
    const r = await api.api
      .raids({ id: soonId })
      .standing.post({ answer: "out" }, signedInAs(quill));

    expect(r.data?.lateCancel).toBe(true);
    // the late cancel goes on the record once the undo time is over
    const characters = await characterRows(community.id);
    const quillChar = must(
      characters.find((c) => c.firstName === "Quill"),
      "Quill's character"
    );

    await finishDrop(soonId, quillChar.id);
    const page = await api.api.me.page.get(signedInAs(quill));

    expect(page.data?.decisions.map((x) => x.kind)).toContain("late-cancel");
  });
});
