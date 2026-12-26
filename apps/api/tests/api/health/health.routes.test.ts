import { describe, expect, test } from "bun:test";
import { Elysia } from "elysia";
import { healthRoutes } from "../../../src/api/health/health.routes";
import { app } from "../../../src/config/app";

describe("GET /api/health", () => {
  test("is ok when the database answers", async () => {
    const res = await app.handle(new Request("http://test/api/health"));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, database: "up" });
  });

  test("is 503 when the database check fails", async () => {
    const failing = new Elysia().use(
      healthRoutes(() => Promise.resolve(false))
    );
    const res = await failing.handle(new Request("http://test/api/health"));

    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, database: "down" });
  });
});
