import { beforeAll, describe, expect, test } from "bun:test";
import { treaty } from "@elysiajs/eden";
import {
  and,
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { app } from "../../../src/config/app";
import { requireAt, requireFirst } from "../../../src/lib/collections/require";
import { must } from "../../helpers/must";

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

let quill: string, vexa: string, mendra: string;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
  vexa = await tokenFor("Vexa");
  mendra = await tokenFor("Mendra");
});

describe("a raid started with its time", () => {
  test("is confirmed at once, and a yes puts the player in the line-up without anyone running a roster", async () => {
    // a Tuesday at 19:00 UTC, about six weeks ahead: an hour several sample players usually keep free
    const day = new Date(Date.now() + 40 * 24 * 3_600_000);

    day.setUTCDate(day.getUTCDate() + ((2 - day.getUTCDay() + 7) % 7));
    const startsAt = day.setUTCHours(19, 0, 0, 0);
    const made = await api.api.lead.raids.post(
      { raidKey: "barrow-deeps", lengthHours: 3, startsAt },
      signedInAs(vexa)
    );

    expect(made.status).toBe(200);
    const raidId = must(made.data?.raidId, "the new raid");
    const [row] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, raidId));

    expect(must(row, "row").status).toBe("confirmed");
    expect(must(row, "row").startsAt.getTime()).toBe(startsAt);
    expect(
      await statusOf(
        api.api
          .raids({ id: raidId })
          .standing.post({ answer: "in" }, signedInAs(vexa))
      )
    ).toBe(200);
    const roster = await db()
      .select()
      .from(schema.raidRoster)
      .where(eq(schema.raidRoster.raidId, raidId));

    expect(roster.length).toBe(1); // only the one who pressed yes: usual hours sign nobody up
    // a yes is a commitment: it cannot be given to a second raid at the same time
    const twin = requireFirst(
      await db()
        .insert(schema.scheduledRaids)
        .values({
          communityId: must(row, "row").communityId,
          raidKey: "onyxias-lair",
          startsAt: new Date(startsAt + 3_600_000),
          lengthHours: 2,
          status: "confirmed",
          leaderUserId: await userIdOf("Brakk"),
          options: 1,
        })
        .returning({ id: schema.scheduledRaids.id }),
      "twin"
    );

    expect(
      await statusOf(
        api.api
          .raids({ id: must(twin, "twin").id })
          .standing.post({ answer: "in" }, signedInAs(vexa))
      )
    ).toBe(409);
    // two taps at once, on two raids at the same time: exactly one becomes a yes
    const both = await Promise.all(
      [raidId, must(twin, "twin").id].map((id) =>
        statusOf(
          api.api
            .raids({ id })
            .standing.post({ answer: "in" }, signedInAs(mendra))
        )
      )
    );

    expect(both.sort((a, b) => a - b)).toEqual([200, 409]);
    await db()
      .delete(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, must(twin, "twin").id));
    // the leader sees who is usually free and has not answered, and the nudge goes to them alone
    const waiting = await api.api.lead
      .raids({ id: raidId })
      .unanswered.get(signedInAs(vexa));

    expect(waiting.data?.names.length).toBe(waiting.data?.count);
    expect(waiting.data?.names).not.toContain("Vexa");
    // everyone was asked when the raid was created, so nobody can be asked again yet
    expect(waiting.data?.count).toBeGreaterThan(0);
    expect(waiting.data?.askable).toBe(0);
    const nudgedAgain = await api.api.lead
      .raids({ id: raidId })
      .nudge.post(undefined, signedInAs(vexa));

    expect(nudgedAgain.data?.queued).toBe(0);
    // a day later the ask goes out again as the raid's card, once
    await db()
      .update(schema.outbox)
      .set({ createdAt: new Date(Date.now() - 86_400_000) })
      .where(eq(schema.outbox.raidId, raidId));
    const askedAgain = await api.api.lead
      .raids({ id: raidId })
      .unanswered.get(signedInAs(vexa));

    expect(askedAgain.data?.askable).toBe(waiting.data?.count);
    const nudged = await api.api.lead
      .raids({ id: raidId })
      .nudge.post(undefined, signedInAs(vexa));

    expect(nudged.data?.queued).toBe(waiting.data?.count);
    const nudgedTwice = await api.api.lead
      .raids({ id: raidId })
      .nudge.post(undefined, signedInAs(vexa));

    expect(nudgedTwice.data?.queued).toBe(0);
    const options = await api.api.lead["start-times"].get({
      query: { raidKey: "barrow-deeps" },
      ...signedInAs(vexa),
    });

    expect(options.data?.rows.length).toBeGreaterThan(0);
    // moving it asks everyone again
    const moved = await api.api.lead
      .raids({ id: raidId })
      .confirm.post({ startsAt: startsAt + 3_600_000 }, signedInAs(vexa));

    expect(moved.status).toBe(200);
    const answers = await db()
      .select()
      .from(schema.raidAnswers)
      .where(eq(schema.raidAnswers.raidId, raidId));

    expect(answers.length).toBe(0);
  });
});

describe("announcements for proposed raids", () => {
  test("a proposed raid is announced to every player with a character, and only leaders can propose", async () => {
    expect(
      await statusOf(
        api.api.lead.raids.post(
          { raidKey: "onyxias-lair", lengthHours: 2 },
          signedInAs(quill)
        )
      )
    ).toBe(403);
    const r = await api.api.lead.raids.post(
      { raidKey: "onyxias-lair", lengthHours: 2 },
      signedInAs(vexa)
    );

    expect(r.status).toBe(200);
    const sent = await db()
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.kind, "raid-proposed"),
          eq(schema.outbox.raidId, must(r.data?.raidId, "the new raid"))
        )
      );
    const chars = await db().select().from(schema.characters);

    expect(sent.length).toBe(chars.length);
  });
});
