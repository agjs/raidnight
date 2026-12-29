import { Elysia } from "elysia";

import {
  ASSIGN_BODY,
  ASSIGN_ERRORS,
  ASSIGN_PARAMS,
  ASSIGN_RAID_PARAMS,
  ASSIGN_RESPONSE,
  ASSIGNABLE_QUERY,
  ASSIGNABLE_RESPONSE,
} from "./assign.schemas";
import { assignableFor, assignToRaid } from "./assign.service";
import { raidById } from "../raids";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

// A leader signs a member up for a raid and puts them in a place. The same permission as removing a player.
export const assignRoutes = new Elysia({
  name: "assignRoutes",
  prefix: "/api",
})
  .use(viewerPlugin)
  .get(
    "/lead/raids/:id/assignable",
    async ({ viewer, params, query }) => {
      requireRole(viewer, ROLE.leader);

      const raid = await raidById(params.id, viewer);

      return { players: await assignableFor(raid, query.group) };
    },
    {
      params: ASSIGN_RAID_PARAMS,
      query: ASSIGNABLE_QUERY,
      response: { 200: ASSIGNABLE_RESPONSE, ...ASSIGN_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/players/:characterId/assign",
    async ({ viewer, params, body }) => {
      const actor = requireRole(viewer, ROLE.leader);
      const raid = await raidById(params.id, viewer);

      return assignToRaid(raid, actor, params.characterId, body);
    },
    {
      params: ASSIGN_PARAMS,
      body: ASSIGN_BODY,
      response: { 200: ASSIGN_RESPONSE, ...ASSIGN_ERRORS },
      detail: { tags: ["Lead"] },
    }
  );
