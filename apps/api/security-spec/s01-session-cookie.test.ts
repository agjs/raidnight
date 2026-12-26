/**
 * S01: the session cookie is HttpOnly, SameSite=Lax and scoped to the whole site, so page scripts cannot read it and
 * other sites do not send it on cross-site requests. Secure is added only in production (src/api/auth/auth.routes.ts),
 * and the test environment is not production, so that flag is not asserted here.
 */
import { beforeAll, describe, expect, test } from "bun:test";

import { app } from "../src/config/app";
import {
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../tests/helpers/db";
import { must } from "../tests/helpers/must";

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
});

async function signInResponse(displayName: string): Promise<Response> {
  const [row] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, displayName));

  return app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: must(row, "row").id }),
    })
  );
}

describe("S01 session cookie", () => {
  test("a sign-in sets the session cookie with HttpOnly, SameSite=Lax and Path=/", async () => {
    const response = await signInResponse("Quill");

    expect(response.status).toBe(200);
    const cookie = response.headers.get("set-cookie") ?? "";

    expect(cookie.startsWith("rp_session=")).toBe(true);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain("Path=/");
  });
});
