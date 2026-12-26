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

describe("my page", () => {
  test("my page shows next raids, facts and the decisions about me", async () => {
    const r = await api.api.me.page.get(signedInAs(quill));

    expect(r.status).toBe(200);
    expect(r.data?.next.length).toBeGreaterThanOrEqual(2);
    expect(r.data?.past.length).toBeGreaterThan(0);
    expect(r.data?.decisions.length).toBeGreaterThanOrEqual(3);
    expect(typeof r.data?.facts?.attended).toBe("number");
  });
});

describe("the facts a leader sees, and the history behind them", () => {
  test("attended and of count the same finished raids: Quill attended 5 of the 7 she was rostered for in six weeks", async () => {
    const page = await api.api.me.page.get(signedInAs(quill));

    expect(page.data?.facts?.of).toBe(7);
    expect(page.data?.facts?.attended).toBe(5);
    expect(page.data?.facts?.attended).toBeLessThanOrEqual(
      must(page.data?.facts?.of, "the count of raids")
    );
    expect(page.data?.past.length).toBe(7);
  });

  test("every past raid says what happened: attended, benched, sat out N bosses, no-show", async () => {
    const page = await api.api.me.page.get(signedInAs(quill));
    const outcomes = page.data?.past.map((p) => p.result) ?? [];

    expect(outcomes).toContain("benched");
    expect(outcomes).toContain("no_show");
    expect(page.data?.past.some((p) => p.sitOuts === 2)).toBe(true);
  });
});
