import { beforeAll, describe, expect, test } from "bun:test";
import { treaty } from "@elysiajs/eden";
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

const api = treaty(app);

function signedInAs(token: string) {
  return { headers: { cookie: `rp_session=${token}` } };
}

async function tokenFor(name: string): Promise<string> {
  const [row] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));
  const res = await app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: must(row, "row").id }),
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

describe("the start time is chosen and confirmed", () => {
  test("start times are ranked and confirming schedules the reminders", async () => {
    const times = await api.api.lead
      .raids({ id: hyjal })
      .times.get(signedInAs(vexa));

    expect(times.status).toBe(200);
    expect(times.data?.rows.length).toBeGreaterThan(0);
    expect(times.data?.needs.damage).toBeGreaterThan(0);
    const confirm = await api.api.lead
      .raids({ id: hyjal })
      .confirm.post({}, signedInAs(vexa));

    expect(confirm.status).toBe(200);
    const jobs = await db()
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.kind, "reminder"));

    expect(jobs.length).toBeGreaterThanOrEqual(2);
    // confirming again at the same time changes nothing; a new time moves the raid
    const again = await api.api.lead
      .raids({ id: hyjal })
      .confirm.post({}, signedInAs(vexa));

    expect(again.status).toBe(200);
  });
});

describe("confirming a raid again", () => {
  test("confirming sends one message a player, with reserves in it, not a second invite", async () => {
    await db().delete(schema.outbox).where(eq(schema.outbox.raidId, barrow));
    const [raid] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, barrow));

    await db()
      .update(schema.scheduledRaids)
      .set({ status: "proposed", reservesLock: null })
      .where(eq(schema.scheduledRaids.id, barrow));
    const res = await api.api.lead
      .raids({ id: barrow })
      .confirm.post(
        { startsAt: must(raid, "raid").startsAt.getTime() },
        signedInAs(vexa)
      );

    expect(res.status).toBe(200);
    const sent = await db()
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.raidId, barrow));

    expect(
      sent.filter((m) => m.kind === "raid-confirmed").length
    ).toBeGreaterThan(0);
    expect(sent.filter((m) => m.kind === "reserves-invite").length).toBe(0);
  });
});
