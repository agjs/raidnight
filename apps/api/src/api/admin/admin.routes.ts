import { Elysia } from "elysia";

import {
  ADMIN_ERRORS,
  INVITE_BODY,
  INVITE_RESPONSE,
  JOIN_PARAMS,
  JOIN_RESPONSE,
  LEAD_MEMBERS_RESPONSE,
  OK_RESPONSE,
  REMOVE_RESPONSE,
  REMOVED_MEMBERS_RESPONSE,
  USER_PARAMS,
} from "./admin.schemas";
import {
  leadMembersOf,
  memberCountOf,
  removedMembersOf,
} from "./admin.service";
import {
  communityById,
  DEFAULT_INVITE_EXPIRY,
  targetOfInviteCode,
  inviteView,
  replaceInvite,
} from "../communities";
import { removeMember, restoreMember } from "../membership";
import { crestOf } from "../../lib/crests/crests";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

export const adminRoutes = new Elysia({ name: "adminRoutes", prefix: "/api" })
  .use(viewerPlugin)
  .get(
    "/join/:code",
    async ({ params }) => {
      const { community, problem } = await targetOfInviteCode(params.code);

      if (!community || problem !== null) {
        return { valid: false, reason: problem, community: null };
      }

      // the invited player sees who they are joining: how many play there and what it says about itself
      const members = await memberCountOf(community.id);

      return {
        valid: true,
        reason: null,
        community: {
          name: community.name,
          slug: community.slug,
          crest: crestOf(community.crest, community.id),
          members,
          about: community.about ?? null,
        },
      };
    },
    {
      params: JOIN_PARAMS,
      response: { 200: JOIN_RESPONSE, ...ADMIN_ERRORS },
      detail: { tags: ["Admin"] },
    }
  )
  .get(
    "/admin/invite",
    async ({ viewer }) => {
      const admin = requireRole(viewer, ROLE.admin);

      return inviteView(await communityById(admin.communityId));
    },
    {
      response: { 200: INVITE_RESPONSE, ...ADMIN_ERRORS },
      detail: { tags: ["Admin"] },
    }
  )
  .post(
    "/admin/invite/replace",
    async ({ viewer, body }) => {
      const admin = requireRole(viewer, ROLE.admin);

      return inviteView(
        await replaceInvite(
          admin.communityId,
          body?.expiry ?? DEFAULT_INVITE_EXPIRY
        )
      );
    },
    {
      body: INVITE_BODY,
      response: { 200: INVITE_RESPONSE, ...ADMIN_ERRORS },
      detail: { tags: ["Admin"] },
    }
  )
  .get(
    "/admin/removed",
    async ({ viewer }) => {
      const admin = requireRole(viewer, ROLE.admin);

      return removedMembersOf(admin.communityId);
    },
    {
      response: { 200: REMOVED_MEMBERS_RESPONSE, ...ADMIN_ERRORS },
      detail: { tags: ["Admin"] },
    }
  )
  .post(
    "/admin/users/:userId/restore",
    async ({ viewer, params }) => {
      const admin = requireRole(viewer, ROLE.admin);

      return restoreMember(admin.communityId, admin.id, params.userId);
    },
    {
      params: USER_PARAMS,
      response: { 200: OK_RESPONSE, ...ADMIN_ERRORS },
      detail: { tags: ["Admin"] },
    }
  )
  .get(
    "/lead/members",
    async ({ viewer }) => {
      const helper = requireRole(viewer, ROLE.helper);

      return leadMembersOf(helper.communityId);
    },
    {
      response: { 200: LEAD_MEMBERS_RESPONSE, ...ADMIN_ERRORS },
      detail: { tags: ["Admin"] },
    }
  )
  .post(
    "/admin/users/:userId/remove",
    async ({ viewer, params }) => {
      const admin = requireRole(viewer, ROLE.admin);

      return removeMember(admin.communityId, admin.id, params.userId);
    },
    {
      params: USER_PARAMS,
      response: { 200: REMOVE_RESPONSE, ...ADMIN_ERRORS },
      detail: { tags: ["Admin"] },
    }
  );
