import { Elysia, t } from "elysia";

import { continueRaid, nextNightOf } from "./lead-continue.service";
import {
  ContinueBody,
  LEAD_ERRORS,
  NextNightResponse,
  RaidCreatedResponse,
} from "./lead.schemas";
import { UUID } from "../../lib/ids/uuid";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

/** A raid too long for one evening goes on another night: what its leader decides on, and the decision. */
export const leadContinueRoutes = new Elysia({
  name: "leadContinueRoutes",
  prefix: "/api",
})
  .use(viewerPlugin)
  .get(
    "/lead/raids/:id/continue",
    async ({ viewer, params }) =>
      nextNightOf(requireRole(viewer, ROLE.leader), params.id),
    {
      params: t.Object({ id: UUID }),
      response: { 200: NextNightResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/continue",
    async ({ viewer, params, body }) =>
      continueRaid(requireRole(viewer, ROLE.leader), params.id, body),
    {
      params: t.Object({ id: UUID }),
      body: ContinueBody,
      response: { 200: RaidCreatedResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  );
