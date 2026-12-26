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
let barrow: string;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
  member = quill;
  mendra = await tokenFor("Mendra");
  barrow = await raidIdOf(quill, "barrow-deeps", "confirmed");
});

describe("attendance", () => {
  test("a helper marks attendance; the result shows on the roster", async () => {
    const quillId = await userIdOf("Quill");
    const [quillCharacter] = await db()
      .select({ id: schema.characters.id })
      .from(schema.characters)
      .where(eq(schema.characters.userId, quillId));
    const cid = must(quillCharacter, "Quill's character").id;
    const put = await api.api.lead
      .raids({ id: barrow })
      .attendance.put(
        { entries: [{ characterId: cid, result: "attended" }] },
        signedInAs(mendra)
      );

    expect(put.status).toBe(200);
    const list = await api.api.lead
      .raids({ id: barrow })
      .attendance.get(signedInAs(mendra));

    expect(list.data?.find((x) => x.characterId === cid)?.result).toBe(
      "attended"
    );
    expect(
      await statusOf(
        api.api.lead
          .raids({ id: barrow })
          .attendance.put({ entries: [] }, signedInAs(member))
      )
    ).toBe(403);
  });
});
