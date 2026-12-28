import { Elysia } from "elysia";

import {
  ADD_BACK_RESPONSE,
  REMOVAL_ERRORS,
  REMOVAL_PARAMS,
  REMOVE_BODY,
  REMOVE_RESPONSE,
} from "./removals.schemas";
import { addBackToRaid, removeFromRaid } from "./removals.service";
import { raidById } from "../raids";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

// A leader takes a player out of a raid, and adds them back. The same permission as changing who plays.
export const removalRoutes = new Elysia({
  name: "removalRoutes",
  prefix: "/api",
})
  .use(viewerPlugin)
  .post(
    "/lead/raids/:id/players/:characterId/remove",
    async ({ viewer, params, body }) => {
      const actor = requireRole(viewer, ROLE.leader);
      const raid = await raidById(params.id, viewer);

      return removeFromRaid(raid, actor, params.characterId, body.reason);
    },
    {
      params: REMOVAL_PARAMS,
      body: REMOVE_BODY,
      response: { 200: REMOVE_RESPONSE, ...REMOVAL_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/players/:characterId/add-back",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);
      const raid = await raidById(params.id, viewer);

      return addBackToRaid(raid, actor, params.characterId);
    },
    {
      params: REMOVAL_PARAMS,
      response: { 200: ADD_BACK_RESPONSE, ...REMOVAL_ERRORS },
      detail: { tags: ["Lead"] },
    }
  );
