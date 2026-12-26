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

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
});

describe("access by role", () => {
  test("no session is refused", async () => {
    expect(await statusOf(api.api.me.get())).toBe(401);
  });

  test("a member sees their own profile", async () => {
    const { status, data } = await api.api.me.get(signedInAs(quill));

    expect(status).toBe(200);
    expect(data?.user.role).toBe("member");
    expect(data?.character?.firstName).toBe("Quill");
  });

  test("dev sign-in refuses an unknown user", async () => {
    // the dev sign-in is not part of the typed API, so it is called on the app directly
    const res = await app.handle(
      new Request("http://test/api/dev/sign-in", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          userId: "00000000-0000-4000-8000-000000000000",
        }),
      })
    );

    expect(res.status).toBe(404);
  });
});
