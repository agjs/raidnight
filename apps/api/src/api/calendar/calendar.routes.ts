import { Elysia } from "elysia";
import { calendarFor } from "./calendar.service";
import { CalendarResponse, ErrorBody } from "./calendar.schemas";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { here, requireRole, viewerPlugin } from "../../middleware/viewer";

export const calendarRoutes = new Elysia({
  name: "calendarRoutes",
  prefix: "/api",
})
  .use(viewerPlugin)
  // members only: raid names, leaders and numbers are not for people outside the community
  .get(
    "/calendar",
    async ({ viewer }) =>
      calendarFor(requireRole(viewer, ROLE.member), here(viewer)),
    {
      response: {
        200: CalendarResponse,
        401: ErrorBody,
        403: ErrorBody,
      },
      detail: { tags: ["Calendar"] },
    }
  );
