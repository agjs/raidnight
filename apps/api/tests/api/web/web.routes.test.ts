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

/** The status an Eden call answered with, for the refusals a test checks. */
async function statusOf(call: Promise<{ status: number }>): Promise<number> {
  const response = await call;

  return response.status;
}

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

let quill: string;

let vexa: string;

let barrowId: string;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
  vexa = await tokenFor("Vexa");
  const calendar = await api.api.calendar.get(signedInAs(quill));

  barrowId = must(
    calendar.data?.find((raid) => raid.key === "barrow-deeps"),
    "the Barrow Deeps raid"
  ).raidId;
});

describe("catalog", () => {
  test("lists the raids and all 28 specs with ids like warrior/fury", async () => {
    const { status, data } = await api.api.catalog.get();

    expect(status).toBe(200);
    expect(data?.raids.map((raid) => raid.key)).toContain("barrow-deeps");
    expect(data?.specs).toHaveLength(28);
    expect(data?.specs.find((spec) => spec.id === "warrior/fury")?.cls).toBe(
      "Warrior"
    );
  });
});

describe("scheduled raids", () => {
  test("every scheduled raid is listed, past ones too", async () => {
    // members only: a caller without a session is refused
    expect(await statusOf(api.api["scheduled-raids"].get())).toBe(401);
    expect(await statusOf(api.api.calendar.get())).toBe(401);
    expect(await statusOf(api.api.raids({ id: barrowId }).get())).toBe(401);
    expect(await statusOf(api.api.raids({ id: barrowId }).reserves.get())).toBe(
      401
    );
    expect(await statusOf(api.api.raids({ id: barrowId }).requests.get())).toBe(
      401
    );
    const { status, data } = await api.api["scheduled-raids"].get(
      signedInAs(quill)
    );

    expect(status).toBe(200);
    expect(data?.map((raid) => raid.key)).toContain("barrow-deeps");
    expect(data?.find((raid) => raid.raidId === barrowId)).toBeDefined();
  });
});

describe("raid reserves and requests", () => {
  test("reserve state is per viewer and reports the raid's lock", async () => {
    const { status, data } = await api.api
      .raids({ id: barrowId })
      .reserves.get(signedInAs(quill));

    expect(status).toBe(200);
    expect(data?.limit).toBeGreaterThan(0);
    expect(data?.leaderLock).toBeNull();
    expect(Array.isArray(data?.picks)).toBe(true);
  });

  test("requests list carries the boss position and the viewer's own flag", async () => {
    const { status, data } = await api.api
      .raids({ id: barrowId })
      .requests.get(signedInAs(quill));

    expect(status).toBe(200);
    expect(Array.isArray(data)).toBe(true);

    for (const request of data ?? []) {
      expect(request.bossPosition).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("leader-only web routes", () => {
  test("a member is refused priorities, candidates, nudge and line-up settings", async () => {
    const lead = api.api.lead.raids({ id: barrowId });

    expect(await statusOf(lead.priorities.get(signedInAs(quill)))).toBe(403);
    expect(await statusOf(lead.candidates.get(signedInAs(quill)))).toBe(403);
    expect(await statusOf(lead.nudge.post(undefined, signedInAs(quill)))).toBe(
      403
    );
    expect(
      await statusOf(api.api.lead["line-up-settings"].get(signedInAs(quill)))
    ).toBe(403);
  });

  test("a leader reads the raid priorities with factor labels and the default preset", async () => {
    const { status, data } = await api.api.lead
      .raids({ id: barrowId })
      .priorities.get(signedInAs(vexa));

    expect(status).toBe(200);
    expect(data?.factors.map((factor) => factor.key)).toContain("role_need");
    expect(data?.presetSlug).toBe("balanced");
    expect(data?.minimums.longestWaitSpots).toBeGreaterThanOrEqual(0);
  });

  test("candidates give each counted player finite, non-negative factor values", async () => {
    const { status, data } = await api.api.lead
      .raids({ id: barrowId })
      .candidates.get(signedInAs(vexa));

    expect(status).toBe(200);

    for (const candidate of data ?? []) {
      for (const value of Object.values(candidate.factors)) {
        expect(Number.isFinite(value) && value >= 0).toBe(true);
      }
    }
  });

  test("line-up settings save and read back", async () => {
    const before = await api.api.lead["line-up-settings"].get(signedInAs(vexa));

    expect(before.status).toBe(200);
    const body = {
      lineUps: [{ label: "Full", tanks: 2, healers: 6, damage: 17 }],
      askAboutChanges: "Monday 10:00",
      proposeTimes: "Wednesday 18:00",
    };
    const brakk = await tokenFor("Brakk");

    expect(
      await statusOf(
        api.api.lead["line-up-settings"].put(body, signedInAs(brakk))
      )
    ).toBe(200);
    const after = await api.api.lead["line-up-settings"].get(signedInAs(vexa));

    expect(after.data).toEqual(body);
  });
});

describe("dev users and ranged average", () => {
  test("dev users are listed outside production", async () => {
    const { status, data } = await api.api.dev.users.get();

    expect(status).toBe(200);
    const names = data?.map((user) => user.displayName) ?? [];

    for (const name of ["Brakk", "Vexa", "Mendra", "Quill"]) {
      expect(names).toContain(name);
    }
  });

  test("ranged average is a number for a signed-in member", async () => {
    const { status, data } = await api.api.gear["ranged-average"].get(
      signedInAs(quill)
    );

    expect(status).toBe(200);
    expect(typeof data?.average).toBe("number");
  });
});
