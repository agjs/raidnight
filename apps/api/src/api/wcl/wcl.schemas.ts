import { t } from "elysia";

export const LogReportBodySchema = t.Object({
  code: t.String({ minLength: 8, maxLength: 200 }),
});

export const LogReportResponse = t.Object({
  code: t.Union([t.String(), t.Null()]),
  syncedAt: t.Union([t.String(), t.Null()]),
  error: t.Union([t.String(), t.Null()]),
});

export const LinkLogReportResponse = t.Object({
  code: t.String(),
  queued: t.Boolean(),
});
