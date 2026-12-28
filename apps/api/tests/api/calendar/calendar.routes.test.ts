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

let quill: string;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
});

describe("calendar and raid", () => {
  test("three upcoming raids, each with a reason", async () => {
    const { status, data } = await api.api.calendar.get(signedInAs(quill));

    expect(status).toBe(200);
    expect(data).toHaveLength(3);
    const hyjal = must(
      data?.find((raid) => raid.key === "hyjal-summit"),
      "the Hyjal raid"
    );

    expect(hyjal.status).toBe("proposed");
    expect(hyjal.reason).toContain("Proposed because");
    expect(hyjal.reason).toContain("best of 3 possible times");
    expect(hyjal.options).toBe(3);
  });

  test("a raid that runs past its planned end stays the first raid until it is ended", async () => {
    const before = await api.api.calendar.get(signedInAs(quill));
    const barrow = must(
      before.data?.find((raid) => raid.status === "confirmed"),
      "the confirmed raid"
    );

    // planned for three hours, started four hours ago and still being played
    await db()
      .update(schema.scheduledRaids)
      .set({ startsAt: new Date(Date.now() - 4 * 3_600_000) })
      .where(eq(schema.scheduledRaids.id, barrow.raidId));
    const during = await api.api.calendar.get(signedInAs(quill));

    expect(during.data?.at(0)?.raidId).toBe(barrow.raidId);
    // a leader ends it: the next raid takes its place
    await db()
      .update(schema.scheduledRaids)
      .set({ status: "done" })
      .where(eq(schema.scheduledRaids.id, barrow.raidId));
    const after = await api.api.calendar.get(signedInAs(quill));

    expect(after.data?.some((raid) => raid.raidId === barrow.raidId)).toBe(
      false
    );
    expect(after.data).toHaveLength(2);
  });
});
