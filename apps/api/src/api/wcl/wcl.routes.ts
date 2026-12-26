import { Elysia, t } from "elysia";
import {
  LinkLogReportResponse,
  LogReportBodySchema,
  LogReportResponse,
} from "./wcl.schemas";
import { raidById } from "../raids";
import { linkLogReport, logReportOf } from "./wcl-report.service";
import { ApiErrors } from "../../lib/errors";
import { UUID } from "../../lib/ids/uuid";
import { codeFromInput } from "../../lib/wcl/wcl-map";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

export const wclRoutes = new Elysia({ name: "wclRoutes", prefix: "/api" })
  .use(viewerPlugin)
  .get(
    "/lead/raids/:id/log-report",
    async ({ viewer, params }) => {
      requireRole(viewer, ROLE.leader);
      const raid = await raidById(params.id, viewer);

      return logReportOf(raid.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: LogReportResponse },
      detail: { tags: ["Warcraft Logs"] },
    }
  )
  .put(
    "/lead/raids/:id/log-report",
    async ({ viewer, params, body }) => {
      requireRole(viewer, ROLE.leader);
      const raid = await raidById(params.id, viewer);
      const code = codeFromInput(body.code);

      if (code === null || code === "") {
        throw ApiErrors.badRequest(
          "that is not a Warcraft Logs report code or link"
        );
      }

      await linkLogReport(raid.id, code);

      return { code, queued: true };
    },
    {
      params: t.Object({ id: UUID }),
      body: LogReportBodySchema,
      response: { 200: LinkLogReportResponse },
      detail: { tags: ["Warcraft Logs"] },
    }
  );
