import { Elysia, t } from "elysia";

import {
  HOLD_ERRORS,
  HoldListResponse,
  RemoveHoldResponse,
  SetHoldBody,
  SetHoldResponse,
} from "./holds.schemas";
import { holdsOf, removeHold, setHold } from "./holds.service";
import { raidById } from "../raids";
import { UUID } from "../../lib/ids/uuid";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

export const holdRoutes = new Elysia({ name: "holdRoutes", prefix: "/api" })
  .use(viewerPlugin)
  .get(
    "/raids/:id/holds",
    async ({ viewer, params }) => {
      requireRole(viewer, ROLE.member);
      const raid = await raidById(params.id, viewer);

      return holdsOf(raid.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: HoldListResponse, ...HOLD_ERRORS },
      detail: { tags: ["Holds"] },
    }
  )
  .post(
    "/lead/raids/:id/holds",
    async ({ viewer, params, body }) => {
      const actor = requireRole(viewer, ROLE.leader);
      const raid = await raidById(params.id, viewer);

      return setHold(raid, { id: actor.id, name: actor.displayName }, body);
    },
    {
      params: t.Object({ id: UUID }),
      body: SetHoldBody,
      response: { 200: SetHoldResponse, ...HOLD_ERRORS },
      detail: { tags: ["Holds"] },
    }
  )
  .delete(
    "/lead/raids/:id/holds/:itemId",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);
      const raid = await raidById(params.id, viewer);

      return removeHold(
        raid,
        { id: actor.id, name: actor.displayName },
        params.itemId
      );
    },
    {
      params: t.Object({ id: UUID, itemId: t.Numeric() }),
      response: { 200: RemoveHoldResponse, ...HOLD_ERRORS },
      detail: { tags: ["Holds"] },
    }
  );
