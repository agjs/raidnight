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

/** Discord's answer arriving at the callback, with the state cookie the sign-in set and, for a member, their session. */
async function callback(state: string, session: string | null) {
  const back = encodeURIComponent("/c/the-late-shift/raid");
  const cookies = [`rp_oauth=s1|UTC|||${back}`];

  if (session !== null) {
    cookies.push(`rp_session=${session}`);
  }

  const address = new URL("http://test/api/auth/discord/callback");

  address.searchParams.set("error", "access_denied");
  address.searchParams.set("state", state);

  return app.handle(
    new Request(address, { headers: { cookie: cookies.join("; ") } })
  );
}

describe("a no on Discord's consent page", () => {
  test("a member who is signed in stays signed in and goes back to their page", async () => {
    const res = await callback("s1", quill);

    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("/c/the-late-shift/raid");
    // no new session is written, and the one they have still works
    expect(res.headers.get("set-cookie")).toBeNull();
    expect(await statusOf(api.api.me.get(signedInAs(quill)))).toBe(200);
  });

  test("a visitor goes to the start page", async () => {
    const res = await callback("s1", null);

    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("/");
  });

  test("an answer that does not carry the sign-in's state is refused", async () => {
    const res = await callback("other", quill);

    expect(res.status).toBe(400);
  });
});

describe("what the sign-in pages are told", () => {
  test("no home Discord server on a server without the setting, and a reachable player is left alone", async () => {
    const methods = await api.api.auth.methods.get();
    const reach = await api.api.me.reach.get(signedInAs(quill));

    expect(methods.data?.homeServer).toBe(false);
    expect(reach.data).toEqual({
      state: "ok",
      homeServer: false,
      reconnect: "none",
    });
  });
});
