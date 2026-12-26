import { beforeAll, describe, expect, test } from "bun:test";
import { treaty } from "@elysiajs/eden";
import { nextWeekdayAt } from "../../../src/lib/time/time";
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
import { requireAt } from "../../../src/lib/collections/require";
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

/**
 * The calendar day of an override. The in-process typed client can hand back a Date where the JSON
 * response carries the day as text, so both are read as the same day.
 */
function dayOf(value: string): string {
  return new Date(value).toISOString().slice(0, 10);
}

/** The user a booked job is for, when its payload names one. */
function payloadUserId(payload: unknown): string | undefined {
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("userId" in payload)
  ) {
    return undefined;
  }

  return typeof payload.userId === "string" ? payload.userId : undefined;
}

let quill: string;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
});

describe("availability", () => {
  test("usual times round-trip in the player's own zone", async () => {
    const before = await api.api.me["usual-times"].get(signedInAs(quill));

    expect(before.data?.timeZone).toBe("Europe/Copenhagen");
    expect(before.data?.slots.length).toBeGreaterThan(0);
    await api.api.me["usual-times"].put(
      { slots: must(before.data?.slots, "the usual times") },
      signedInAs(quill)
    );
    const after = await api.api.me["usual-times"].get(signedInAs(quill));

    expect(after.data?.slots).toEqual(before.data?.slots);
  });

  test("a week's change is recorded and listed", async () => {
    const r = await api.api.me.overrides.post(
      { date: "2026-12-28", from: 19, until: 21, available: true },
      signedInAs(quill)
    );

    expect(r.status).toBe(200);
    const list = await api.api.me.overrides.get(signedInAs(quill));

    expect(
      list.data?.some(
        (x) =>
          dayOf(x.date) === "2026-12-28" &&
          x.from === 19 &&
          x.until === 21 &&
          x.available
      )
    ).toBe(true);
    expect(
      await statusOf(
        api.api.me.overrides.post(
          { date: "2026-12-28", from: 21, until: 19, available: true },
          signedInAs(quill)
        )
      )
    ).toBe(400);
  });
});

describe("the Monday check is booked per player", () => {
  test("saving usual times books the next Monday at 08:00 in the player's own zone", async () => {
    const saved = await api.api.me["usual-times"].put(
      { slots: [{ weekday: 1, hour: 20 }] },
      signedInAs(quill)
    );

    expect(saved.status).toBe(200);
    const quillId = await userIdOf("Quill");
    const queued = await db()
      .select()
      .from(schema.jobs)
      .where(
        and(
          eq(schema.jobs.kind, "weekly-check-user"),
          eq(schema.jobs.status, "queued")
        )
      );
    const booked = queued.filter((j) => payloadUserId(j.payload) === quillId);

    expect(booked.length).toBe(1);
    expect(must(booked[0], "booked[0]").runAt.getTime()).toBe(
      nextWeekdayAt("Europe/Copenhagen", Date.now(), 0, 8)
    );
  });
});
