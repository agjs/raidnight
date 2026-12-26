import { Elysia, t } from "elysia";

import {
  OkResponse,
  LEAD_ERRORS,
  PIN,
  PinResponse,
  PlayerListResponse,
} from "./lead.schemas";
import {
  playerList,
  setMemberRole,
  setPlayerPin,
} from "./lead-players.service";
import { UUID } from "../../lib/ids/uuid";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

export const leadPlayersRoutes = new Elysia({
  name: "leadPlayersRoutes",
  prefix: "/api",
})
  .use(viewerPlugin)
  .get(
    "/lead/players",
    async ({ viewer }) => {
      const actor = requireRole(viewer, ROLE.helper);

      return playerList(actor);
    },
    {
      response: { 200: PlayerListResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/players/:characterId/pin",
    async ({ viewer, params, body }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return setPlayerPin(actor, params.characterId, body.pin);
    },
    {
      params: t.Object({ characterId: UUID }),
      body: t.Object({ pin: PIN }),
      response: { 200: PinResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/admin/users/:userId/role",
    async ({ viewer, params, body }) => {
      const actor = requireRole(viewer, ROLE.admin);

      return setMemberRole(actor, params.userId, body.role);
    },
    {
      params: t.Object({ userId: UUID }),
      body: t.Object({
        role: t.Union([
          t.Literal(ROLE.admin),
          t.Literal(ROLE.leader),
          t.Literal(ROLE.helper),
          t.Literal(ROLE.member),
        ]),
      }),
      response: { 200: OkResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  );
