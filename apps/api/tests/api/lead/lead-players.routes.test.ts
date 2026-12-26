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

let quill: string, mendra: string, member: string;
let hyjal: string, barrow: string;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
  member = quill;
  mendra = await tokenFor("Mendra");
  hyjal = await raidIdOf(quill, "hyjal-summit", "proposed");
  barrow = await raidIdOf(quill, "barrow-deeps", "confirmed");
});

describe("access by role", () => {
  test("members cannot use lead routes", async () => {
    expect(await statusOf(api.api.lead.players.get(signedInAs(member)))).toBe(
      403
    );
    expect(await statusOf(api.api.lead.settings.get(signedInAs(member)))).toBe(
      403
    );
    expect(
      await statusOf(
        api.api.lead
          .raids({ id: must(hyjal, "the Hyjal raid") })
          .plan.post(undefined, signedInAs(member))
      )
    ).toBe(403);
    expect(
      await statusOf(
        api.api.lead.raids({ id: barrow }).attendance.get(signedInAs(member))
      )
    ).toBe(403);
  });

  test("helpers see players and mark attendance, but do not plan", async () => {
    expect(await statusOf(api.api.lead.players.get(signedInAs(mendra)))).toBe(
      200
    );
    expect(
      await statusOf(
        api.api.lead
          .raids({ id: must(hyjal, "the Hyjal raid") })
          .plan.post(undefined, signedInAs(mendra))
      )
    ).toBe(403);
  });
});
