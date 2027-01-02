import { Elysia } from "elysia";

import {
  MoveBody,
  MovedResponse,
  SplitBody,
  STANDBY_PARAMS,
  StandbyBody,
  StandbyResponse,
  TEAM_ERRORS,
  TEAM_PARAMS,
  TeamRaidResponse,
  TeamsResponse,
} from "./teams.schemas";
import { movePlayer } from "./teams-move.service";
import { joinTeams, splitRaid } from "./teams-split.service";
import { setStandby } from "./teams-standby.service";
import { teamsPageOf } from "./teams.service";
import { raidById } from "../raids";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

/** A raid in two teams: every member reads them, and a leader makes, arranges and joins them. */
export const teamsRoutes = new Elysia({ name: "teamsRoutes", prefix: "/api" })
  .use(viewerPlugin)
  .get(
    "/raids/:id/teams",
    async ({ viewer, params }) => {
      const member = requireRole(viewer, ROLE.member);

      return teamsPageOf(member, await raidById(params.id, member));
    },
    {
      params: TEAM_PARAMS,
      response: { 200: TeamsResponse, ...TEAM_ERRORS },
      detail: { tags: ["Raids"] },
    }
  )
  .post(
    "/lead/raids/:id/split",
    async ({ viewer, params, body }) =>
      splitRaid(requireRole(viewer, ROLE.leader), params.id, body),
    {
      params: TEAM_PARAMS,
      body: SplitBody,
      response: { 200: TeamRaidResponse, ...TEAM_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/teams/move",
    async ({ viewer, params, body }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return movePlayer(await raidById(params.id, actor), actor, body);
    },
    {
      params: TEAM_PARAMS,
      body: MoveBody,
      response: { 200: MovedResponse, ...TEAM_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/players/:characterId/standby",
    async ({ viewer, params, body }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return setStandby(
        await raidById(params.id, actor),
        actor,
        params.characterId,
        body.standby
      );
    },
    {
      params: STANDBY_PARAMS,
      body: StandbyBody,
      response: { 200: StandbyResponse, ...TEAM_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/teams/join",
    async ({ viewer, params }) =>
      joinTeams(requireRole(viewer, ROLE.leader), params.id),
    {
      params: TEAM_PARAMS,
      response: { 200: TeamRaidResponse, ...TEAM_ERRORS },
      detail: { tags: ["Lead"] },
    }
  );
