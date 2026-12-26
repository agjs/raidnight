import { Elysia } from "elysia";
import {
  CatalogResponseSchema,
  DevUsersResponseSchema,
  RangedAverageResponseSchema,
  ScheduledRaidsResponseSchema,
} from "./web-catalog.schemas";
import {
  catalogOf,
  devUsersOf,
  playersOf,
  rangedAverageOf,
  scheduledRaidsOf,
} from "./web-catalog.service";
import { PlayersResponseSchema } from "../profile";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

export const webCatalogRoutes = new Elysia({ name: "webCatalogRoutes" })
  .use(viewerPlugin)
  .get("/catalog", () => catalogOf(), {
    response: { 200: CatalogResponseSchema },
    detail: {
      tags: ["Web"],
      summary: "Raids, their boss counts and every spec",
    },
  })
  // The community's players as members see each other: character, the name they go by, professions, Armory link.
  .get(
    "/players",
    ({ viewer }) => playersOf(requireRole(viewer, ROLE.member)),
    {
      response: { 200: PlayersResponseSchema },
      detail: {
        tags: ["Web"],
        summary: "The community's players, as members see them",
      },
    }
  )
  .get(
    "/scheduled-raids",
    ({ viewer }) => scheduledRaidsOf(requireRole(viewer, ROLE.member)),
    {
      response: { 200: ScheduledRaidsResponseSchema },
      detail: {
        tags: ["Web"],
        summary: "The community's scheduled raids, soonest first",
      },
    }
  )
  .get(
    "/gear/ranged-average",
    ({ viewer }) => rangedAverageOf(requireRole(viewer, ROLE.member)),
    {
      response: { 200: RangedAverageResponseSchema },
      detail: {
        tags: ["Web"],
        summary: "Average gear score of the other players in the viewer's role",
      },
    }
  )
  .get("/dev/users", () => devUsersOf(), {
    response: { 200: DevUsersResponseSchema },
    detail: {
      tags: ["Web"],
      summary: "Sample users of the development sign-in (not in production)",
    },
  });
