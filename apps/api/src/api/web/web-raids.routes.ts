import { Elysia } from "elysia";
import { PAST_RAIDS_SHOWN } from "./web.constants";
import {
  PastRaidsQuerySchema,
  PastRaidsResponseSchema,
  RaidParamsSchema,
  RaidReservesResponseSchema,
  RaidRequestsResponseSchema,
  ReserveBoardResponseSchema,
} from "./web-raids.schemas";
import { raidRequestsOf, raidReservesOf } from "./web-raids.service";
import { pastRaidsOf, raidById, reserveBoardOf } from "../raids";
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
  )
  // Everyone's reserves: open to every member of the raid's community, before the raid and after it.
  .get(
    "/raids/:id/reserves/all",
    async ({ viewer, params }) => {
      requireRole(viewer, ROLE.member);

      return reserveBoardOf(await raidById(params.id, viewer));
    },
    {
      params: RaidParamsSchema,
      response: { 200: ReserveBoardResponseSchema },
      detail: {
        tags: ["Web"],
        summary:
          "Every player's soft reserves on a raid, by item and by player",
      },
    }
  )
  .get(
    "/past-raids",
    ({ viewer, query }) =>
      pastRaidsOf(
        requireRole(viewer, ROLE.member),
        query.limit ?? PAST_RAIDS_SHOWN
      ),
    {
      query: PastRaidsQuerySchema,
      response: { 200: PastRaidsResponseSchema },
      detail: {
        tags: ["Web"],
        summary: "The community's ended raids, newest first",
      },
    }
  );
