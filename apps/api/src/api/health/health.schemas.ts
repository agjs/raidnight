import { t } from "elysia";

export const HealthResponse = t.Object({
  ok: t.Boolean(),
  database: t.Union([t.Literal("up"), t.Literal("down")]),
});
