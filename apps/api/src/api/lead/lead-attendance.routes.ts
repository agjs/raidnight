import { Elysia, t } from "elysia";

import {
  ATTENDANCE_RESULT,
  AttendanceListResponse,
  AttendanceSavedResponse,
  DecisionListResponse,
  LEAD_ERRORS,
} from "./lead.schemas";
import {
  attendanceOf,
  decisionsOf,
  saveAttendance,
} from "./lead-attendance.service";
import { UUID } from "../../lib/ids/uuid";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

export const leadAttendanceRoutes = new Elysia({
  name: "leadAttendanceRoutes",
  prefix: "/api",
})
  .use(viewerPlugin)
  .get(
    "/lead/raids/:id/attendance",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.helper);

      return attendanceOf(actor, params.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: AttendanceListResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .put(
    "/lead/raids/:id/attendance",
    async ({ viewer, params, body }) => {
      const actor = requireRole(viewer, ROLE.helper);

      return saveAttendance(actor, params.id, body.entries);
    },
    {
      params: t.Object({ id: UUID }),
      body: t.Object({
        entries: t.Array(
          t.Object({
            characterId: UUID,
            result: ATTENDANCE_RESULT,
          })
        ),
      }),
      response: { 200: AttendanceSavedResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .get(
    "/lead/raids/:id/decisions",
    async ({ viewer, params }) => {
      requireRole(viewer, ROLE.helper);

      return decisionsOf(params.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: DecisionListResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  );
