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

let vexa: string, brakk: string;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  vexa = await tokenFor("Vexa");
  brakk = await tokenFor("Brakk");
});

describe("access by role", () => {
  test("leaders can plan and set presets; settings are for admins to change", async () => {
    expect(
      await statusOf(
        api.api.lead.settings.put(
          { values: { overflowRatio: 0.3 } },
          signedInAs(vexa)
        )
      )
    ).toBe(403);
    expect(
      await statusOf(
        api.api.lead.settings.put(
          { values: { overflowRatio: 0.3 } },
          signedInAs(brakk)
        )
      )
    ).toBe(200);
  });

  test("bad priority weights are a 400", async () => {
    expect(
      await statusOf(
        api.api.lead.presets.post(
          { name: "Bad", weights: { luck: 3 } },
          signedInAs(vexa)
        )
      )
    ).toBe(400);
  });
});
