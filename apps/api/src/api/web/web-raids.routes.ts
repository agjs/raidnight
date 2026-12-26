import { Elysia } from "elysia";
import {
  RaidParamsSchema,
  RaidReservesResponseSchema,
  RaidRequestsResponseSchema,
} from "./web-raids.schemas";
import { raidRequestsOf, raidReservesOf } from "./web-raids.service";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

export const webRaidsRoutes = new Elysia({ name: "webRaidsRoutes" })
  .use(viewerPlugin)
  .get(
    "/raids/:id/requests",
    ({ viewer, params }) =>
      raidRequestsOf(requireRole(viewer, ROLE.member), params.id),
    {
      params: RaidParamsSchema,
      response: { 200: RaidRequestsResponseSchema },
      detail: {
        tags: ["Web"],
        summary: "The boss requests a raid has, in boss order",
      },
    }
  )
  .get(
    "/raids/:id/reserves",
    ({ viewer, params }) =>
      raidReservesOf(requireRole(viewer, ROLE.member), params.id),
    {
      params: RaidParamsSchema,
      response: { 200: RaidReservesResponseSchema },
      detail: {
        tags: ["Web"],
        summary:
          "The caller's soft reserves on a raid and whether they are locked",
      },
    }
  );
