import { Elysia, t } from "elysia";

import { callForPlayers, callOf } from "./lead-call.service";
import { CalledResponse, CallResponse, LEAD_ERRORS } from "./lead.schemas";
import { UUID } from "../../lib/ids/uuid";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

/** A raid that misses players: who would be asked, and asking them. */
export const leadCallRoutes = new Elysia({
  name: "leadCallRoutes",
  prefix: "/api",
})
  .use(viewerPlugin)
  .get(
    "/lead/raids/:id/call",
    async ({ viewer, params }) =>
      callOf(requireRole(viewer, ROLE.leader), params.id),
    {
      params: t.Object({ id: UUID }),
      response: { 200: CallResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/call",
    async ({ viewer, params }) =>
      callForPlayers(requireRole(viewer, ROLE.leader), params.id),
    {
      params: t.Object({ id: UUID }),
      response: { 200: CalledResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  );
