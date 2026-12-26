/**
 * S02: routes that act for a person refuse a caller with no session. Each request names no cookie, so the answer must
 * be a client error (4xx), never data and never a server error.
 */
import { beforeAll, describe, expect, test } from "bun:test";

import { app } from "../src/config/app";
import { devSeed, migrateDatabase, seedGameData } from "../tests/helpers/db";

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
});

const BASE = "http://test";
const JSON_TYPE = "application/json";
const RAID = "00000000-0000-4000-8000-000000000000";
const WITH_BODY = new Set(["POST", "PUT"]);

const ANONYMOUS_CALLS: { method: string; path: string }[] = [
  { method: "GET", path: "/api/me/profile" },
  { method: "PUT", path: "/api/me/profile" },
  { method: "GET", path: `/api/lead/raids/${RAID}/holds` },
  { method: "POST", path: `/api/lead/raids/${RAID}/holds` },
];

describe("S02 protected routes refuse an anonymous caller", () => {
  test.each(ANONYMOUS_CALLS)(
    "refuses a call without a session: method and path below",
    async ({ method, path }) => {
      const response = await app.handle(
        new Request(new URL(path, BASE), {
          method,
          headers: { "content-type": JSON_TYPE },
          body: WITH_BODY.has(method) ? JSON.stringify({}) : undefined,
        })
      );

      // 4xx: a refusal (401 for no session; 422 when the body is checked first, which is also not data).
      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(response.status).toBeLessThan(500);
    }
  );
});
