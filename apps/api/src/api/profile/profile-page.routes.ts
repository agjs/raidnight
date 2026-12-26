import { Elysia, t } from "elysia";
import { decisionWhy, myPage } from "./profile-page.service";
import {
  DecisionSchema,
  LeaveCommunityResponseSchema,
  MyPageResponseSchema,
} from "./profile-page.schemas";
import { leaveCommunity } from "../membership";
import { UUID } from "../../lib/ids/uuid";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

export const mePageRoutes = new Elysia({ name: "mePageRoutes" })
  .use(viewerPlugin)
  .get("/page", ({ viewer }) => myPage(requireRole(viewer, ROLE.member)), {
    response: { 200: MyPageResponseSchema },
    detail: {
      tags: ["Profile"],
      summary: '"My page": the player\'s next raids, facts and decisions',
    },
  })
  .get(
    "/decisions/:id/why",
    ({ viewer, params }) =>
      decisionWhy(requireRole(viewer, ROLE.member), params.id),
    {
      params: t.Object({ id: UUID }),
      response: { 200: DecisionSchema },
      detail: {
        tags: ["Profile"],
        summary: "Why one decision about the player was made",
      },
    }
  )
  // Leaving the community: same as an admin's removal, but no notice, and the decision says they left.
  .post(
    "/leave",
    ({ viewer }) => {
      const member = requireRole(viewer, ROLE.member);

      return leaveCommunity(member.communityId, member.id);
    },
    {
      response: { 200: LeaveCommunityResponseSchema },
      detail: { tags: ["Profile"], summary: "Leave the community" },
    }
  );
