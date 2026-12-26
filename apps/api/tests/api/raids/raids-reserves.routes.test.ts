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

let quill: string, barrow: string;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
  barrow = await raidIdOf(quill, "barrow-deeps", "confirmed");
});

describe("loot and soft reserves", () => {
  test("loot: every item comes with usability, score and best-in-slot figures", async () => {
    const r = await api.api.raids({ id: barrow }).loot.get(signedInAs(quill));

    expect(r.status).toBe(200);
    expect(r.data?.items.length).toBeGreaterThan(0);
    expect(r.data?.bestInSlot.total).toBeGreaterThan(0);
    expect(r.data?.bestInSlot.inRaid).toBeGreaterThanOrEqual(0);
    const cannot = r.data?.items.find((i) => !i.canUse);

    if (cannot) {
      expect(cannot.bestInSlot).toBe(false);
    }

    expect(r.data?.items.every((i) => typeof i.score === "number")).toBe(true);
  });

  test("soft reserves: up to the limit, refused beyond it, and removable", async () => {
    const lootList = await api.api
      .raids({ id: barrow })
      .loot.get(signedInAs(quill));
    const loot = lootList.data?.items.filter((i) => i.canUse) ?? [];

    expect(loot.length).toBeGreaterThanOrEqual(3);
    const [a, b, c] = loot;

    expect(
      await statusOf(
        api.api
          .raids({ id: barrow })
          .reserves.post({ itemId: must(a, "a").id }, signedInAs(quill))
      )
    ).toBe(200);
    expect(
      await statusOf(
        api.api
          .raids({ id: barrow })
          .reserves.post({ itemId: must(b, "b").id }, signedInAs(quill))
      )
    ).toBe(200);
    const over = await api.api
      .raids({ id: barrow })
      .reserves.post({ itemId: must(c, "c").id }, signedInAs(quill));

    expect(over.status).toBe(409);
    expect(JSON.stringify(over.error?.value)).toContain("limit");
    expect(
      await statusOf(
        api.api
          .raids({ id: barrow })
          .reserves({ itemId: must(a, "a").id })
          .delete(undefined, signedInAs(quill))
      )
    ).toBe(200);
  });

  test("an item that does not drop in this raid is refused", async () => {
    const r = await api.api
      .raids({ id: barrow })
      .reserves.post({ itemId: 999999 }, signedInAs(quill));

    expect(r.status).toBe(404);
  });
});
