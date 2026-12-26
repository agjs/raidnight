import { Elysia } from "elysia";
import { HealthResponse } from "./health.schemas";
import { databaseReachable } from "./health.service";

export function healthRoutes(
  check: () => Promise<boolean> = databaseReachable
) {
  return new Elysia().get(
    "/api/health",
    async ({ set }) => {
      const ok = await check();

      if (!ok) {
        set.status = 503;
      }

      return { ok, database: ok ? "up" : "down" };
    },
    {
      response: { 200: HealthResponse, 503: HealthResponse },
      detail: { tags: ["Health"] },
    }
  );
}
