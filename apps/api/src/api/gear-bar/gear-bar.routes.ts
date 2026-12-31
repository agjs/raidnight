import { Elysia } from "elysia";

import {
  GEAR_BAR_ERRORS,
  GEAR_BAR_RAID_PARAMS,
  GEAR_STEPS_RESPONSE,
  LET_IN_PARAMS,
  LET_IN_RESPONSE,
  SET_GEAR_BAR_BODY,
  SET_GEAR_BAR_RESPONSE,
} from "./gear-bar.schemas";
import { gearStepsFor, letInToRaid, setGearBar } from "./gear-bar.service";
import { raidById } from "../raids";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

// A raid's gear bar: the steps to pick from, setting it, and letting one player in despite it. Leaders only.
export const gearBarRoutes = new Elysia({
  name: "gearBarRoutes",
  prefix: "/api",
})
  .use(viewerPlugin)
  .get(
    "/lead/gear-steps",
    async ({ viewer }) => gearStepsFor(requireRole(viewer, ROLE.leader)),
    {
      response: { 200: GEAR_STEPS_RESPONSE, ...GEAR_BAR_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/gear-bar",
    async ({ viewer, params, body }) => {
      const actor = requireRole(viewer, ROLE.leader);
      const raid = await raidById(params.id, viewer);

      return setGearBar(raid, actor, body.score);
    },
    {
      params: GEAR_BAR_RAID_PARAMS,
      body: SET_GEAR_BAR_BODY,
      response: { 200: SET_GEAR_BAR_RESPONSE, ...GEAR_BAR_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/players/:characterId/let-in",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);
      const raid = await raidById(params.id, viewer);

      return letInToRaid(raid, actor, params.characterId);
    },
    {
      params: LET_IN_PARAMS,
      response: { 200: LET_IN_RESPONSE, ...GEAR_BAR_ERRORS },
      detail: { tags: ["Lead"] },
    }
  );
