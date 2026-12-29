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

/** A calendar day some days from today: a change is listed while its day is no more than a week past. */
function dayAhead(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}

const FIRST_DAY = dayAhead(3);

const SECOND_DAY = dayAhead(4);

const THIRD_DAY = dayAhead(5);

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

  test("the player's own record says whether usual times are set, so the site can ask for them once", async () => {
    const before = await api.api.me["usual-times"].get(signedInAs(quill));
    const slots = must(before.data?.slots, "the usual times");
    const withTimes = await api.api.me.get(signedInAs(quill));

    expect(withTimes.data?.usualTimesSet).toBe(true);

    await api.api.me["usual-times"].put({ slots: [] }, signedInAs(quill));
    const without = await api.api.me.get(signedInAs(quill));

    expect(without.data?.usualTimesSet).toBe(false);

    await api.api.me["usual-times"].put({ slots }, signedInAs(quill));
  });

  test("a week's change is recorded and listed", async () => {
    const r = await api.api.me.overrides.post(
      { date: FIRST_DAY, from: 1140, until: 1260, available: true },
      signedInAs(quill)
    );

    expect(r.status).toBe(200);
    const list = await api.api.me.overrides.get(signedInAs(quill));

    expect(
      list.data?.some(
        (x) =>
          dayOf(x.date) === FIRST_DAY &&
          x.from === 1140 &&
          x.until === 1260 &&
          x.available
      )
    ).toBe(true);
    expect(
      await statusOf(
        api.api.me.overrides.post(
          { date: FIRST_DAY, from: 1260, until: 1140, available: true },
          signedInAs(quill)
        )
      )
    ).toBe(400);
  });
});

describe("the Monday check is booked per player", () => {
  test("saving usual times books the next Monday at 08:00 in the player's own zone", async () => {
    const saved = await api.api.me["usual-times"].put(
      { slots: [{ weekday: 1, minute: 1200 }] },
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

/** Every quarter of an hour of a weekday from one minute of the day until another. */
function quartersOn(weekday: number, from: number, until: number) {
  return Array.from({ length: (until - from) / 15 }, (_, index) => ({
    weekday,
    minute: from + index * 15,
  }));
}

describe("usual times by the quarter of an hour", () => {
  test("Wednesday 22:30 until 01:15 is kept as given, and stored in UTC quarters", async () => {
    // Wednesday 22:30 to midnight, then Thursday 00:00 to 01:15
    const slots = [...quartersOn(2, 1350, 1440), ...quartersOn(3, 0, 75)];
    const saved = await api.api.me["usual-times"].put(
      { slots },
      signedInAs(quill)
    );

    expect(saved.data).toEqual({ ok: true, minutes: 165 });
    const after = await api.api.me["usual-times"].get(signedInAs(quill));

    expect(after.data?.slots).toEqual(slots);
    const rows = await db()
      .select({
        weekday: schema.usualQuarters.weekday,
        quarter: schema.usualQuarters.quarter,
      })
      .from(schema.usualQuarters)
      .where(eq(schema.usualQuarters.userId, await userIdOf("Quill")));
    const stored = rows
      .map((row) => row.weekday * 96 + row.quarter)
      .sort((left, right) => left - right);

    // Copenhagen is an hour ahead in winter and two in summer: 22:30 local is 21:30 or 20:30 UTC on Wednesday
    expect(stored.length).toBe(11);
    expect([2 * 96 + 86, 2 * 96 + 82]).toContain(must(stored[0], "a quarter"));
    expect(
      must(stored.at(-1), "a quarter") - must(stored[0], "a quarter")
    ).toBe(10);
  });

  test("my page counts the week in minutes", async () => {
    const page = await api.api.me.page.get(signedInAs(quill));

    expect(page.data?.usualMinutes).toBe(165);
  });

  test("a time off the quarter hour, or past the day, is refused", async () => {
    for (const minute of [20, 1350.5, 1440, -15]) {
      expect(
        await statusOf(
          api.api.me["usual-times"].put(
            { slots: [{ weekday: 1, minute }] },
            signedInAs(quill)
          )
        )
      ).toBe(422);
    }
  });

  test("a zone half an hour off UTC gets back the times it gave", async () => {
    const mendraId = await userIdOf("Mendra");

    await db()
      .update(schema.users)
      .set({ timeZone: "Asia/Kolkata" })
      .where(eq(schema.users.id, mendraId));
    const mendra = await tokenFor("Mendra");
    const slots = [
      ...quartersOn(0, 30, 120),
      ...quartersOn(4, 1200, 1440),
      ...quartersOn(5, 0, 45),
    ];

    await api.api.me["usual-times"].put({ slots }, signedInAs(mendra));
    const first = await api.api.me["usual-times"].get(signedInAs(mendra));

    expect(first.data?.timeZone).toBe("Asia/Kolkata");
    expect(first.data?.slots).toEqual(slots);
    // saving what was read changes nothing: with whole hours each save moved such a zone's times
    await api.api.me["usual-times"].put(
      { slots: must(first.data?.slots, "the usual times") },
      signedInAs(mendra)
    );
    const second = await api.api.me["usual-times"].get(signedInAs(mendra));

    expect(second.data?.slots).toEqual(slots);
    const [friday] = await db()
      .select({ quarter: schema.usualQuarters.quarter })
      .from(schema.usualQuarters)
      .where(
        and(
          eq(schema.usualQuarters.userId, mendraId),
          eq(schema.usualQuarters.weekday, 4)
        )
      )
      .orderBy(schema.usualQuarters.quarter)
      .limit(1);

    // Friday 20:00 in Kolkata is Friday 14:30 UTC
    expect(must(friday, "a Friday quarter").quarter).toBe(14 * 4 + 2);
  });
});

describe("a week's change by the quarter of an hour", () => {
  test("22:30 until 23:45 is listed with its minutes", async () => {
    const added = await api.api.me.overrides.post(
      { date: SECOND_DAY, from: 1350, until: 1425, available: true },
      signedInAs(quill)
    );

    expect(added.status).toBe(200);
    const list = await api.api.me.overrides.get(signedInAs(quill));
    const change = must(
      list.data?.find((entry) => dayOf(entry.date) === SECOND_DAY),
      "the change"
    );

    expect([change.from, change.until]).toEqual([1350, 1425]);
    expect(
      new Date(change.endsAt).getTime() - new Date(change.startsAt).getTime()
    ).toBe(75 * 60_000);
  });

  test("a whole day away ends at midnight, minute 1440", async () => {
    await api.api.me.overrides.post(
      { date: THIRD_DAY, from: 0, until: 1440, available: false },
      signedInAs(quill)
    );
    const list = await api.api.me.overrides.get(signedInAs(quill));
    const away = must(
      list.data?.find((entry) => dayOf(entry.date) === THIRD_DAY),
      "the away day"
    );

    expect([away.from, away.until, away.available]).toEqual([0, 1440, false]);
  });

  test("a time off the quarter hour is refused", async () => {
    expect(
      await statusOf(
        api.api.me.overrides.post(
          { date: SECOND_DAY, from: 19, until: 21, available: true },
          signedInAs(quill)
        )
      )
    ).toBe(422);
  });
});
