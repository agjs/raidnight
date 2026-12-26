import { Elysia, t } from "elysia";
import { ReserveBodySchema, ReservePicksResponse } from "./raids.schemas";
import { characterOf } from "./raids-character.service";
import { raidById } from "./raids-detail.service";
import { removeReserveFor, reserveItemFor } from "./raids-reserves.service";
import { UUID } from "../../lib/ids/uuid";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

// Soft reserves: a character picks an item of the raid, or takes the pick back.
export const raidReserveRoutes = new Elysia({ name: "raidReserveRoutes" })
  .use(viewerPlugin)
  .post(
    "/raids/:id/reserves",
    async ({ viewer, params, body }) => {
      const { char } = await characterOf(requireRole(viewer, ROLE.member));
      const raid = await raidById(params.id, viewer);

      return reserveItemFor(raid, char, body.itemId);
    },
    {
      params: t.Object({ id: UUID }),
      body: ReserveBodySchema,
      response: { 200: ReservePicksResponse },
      detail: { tags: ["Raids"] },
    }
  )
  .delete(
    "/raids/:id/reserves/:itemId",
    async ({ viewer, params }) => {
      const { char } = await characterOf(requireRole(viewer, ROLE.member));
      const raid = await raidById(params.id, viewer);

      return removeReserveFor(raid, char, params.itemId);
    },
    {
      params: t.Object({ id: UUID, itemId: t.Numeric() }),
      response: { 200: ReservePicksResponse },
      detail: { tags: ["Raids"] },
    }
  );
