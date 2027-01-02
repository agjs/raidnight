import { Elysia, t } from "elysia";
import {
  communitiesToReview,
  closeCommunity,
  reviewCommunity,
  updateCommunity,
} from "./communities-admin.service";
import {
  communityById,
  markCommunityClosed,
  platformCommunities,
  saveCommunityRules,
} from "./communities.service";
import {
  decideJoinRequest,
  joinRequestsOf,
} from "./communities-join-requests.service";
import {
  AdminCommunity,
  CommunityToReview,
  DecidedJoinRequest,
  DecideJoinRequestBody,
  ErrorBody,
  JoinRequestRow,
  OkResponse,
  PlatformCommunity,
  ReviewCommunityBody,
  SaveRulesBody,
  SavedRules,
  UpdateCommunityBody,
  UpdatedCommunity,
} from "./communities.schemas";
import { aboutDocOf, publicStateOf } from "./communities.utils";
import { CRESTS } from "../../lib/crests/crests.constants";
import { crestOf } from "../../lib/crests/crests";
import { ApiErrors } from "../../lib/errors";
import { UUID } from "../../lib/ids/uuid";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import {
  requireRole,
  requireUser,
  viewerPlugin,
} from "../../middleware/viewer";
import { type IViewer } from "../../middleware/viewer.types";

const ADMIN_TAG = "Community admin";

const PLATFORM_TAG = "Platform";

/** The platform's owner, or a refusal. Signed in is checked first, so a stranger gets 401, not 403. */
function requirePlatformOwner(viewer: IViewer | null | undefined): IViewer {
  const user = requireUser(viewer);

  if (!user.platformOwner) {
    throw ApiErrors.forbidden("only the platform's owner");
  }

  return user;
}

const ADMIN_ERRORS = { 401: ErrorBody, 403: ErrorBody } as const;

const ID_PARAMS = t.Object({ id: UUID });

// The platform's owner: every community, communities waiting for review, and closing one.
const platformRoutes = new Elysia()
  .use(viewerPlugin)
  .resolve(({ viewer }) => ({ owner: requirePlatformOwner(viewer) }))
  .get("/platform/communities", async () => platformCommunities(), {
    response: {
      200: t.Array(PlatformCommunity),
      401: ErrorBody,
      403: ErrorBody,
    },
    detail: { tags: [PLATFORM_TAG] },
  })
  // Communities that asked to be public wait here for the owner's answer.
  .get("/platform/review", async () => communitiesToReview(), {
    response: {
      200: t.Array(CommunityToReview),
      401: ErrorBody,
      403: ErrorBody,
    },
    detail: { tags: [PLATFORM_TAG] },
  })
  .post(
    "/platform/review/:id",
    async ({ params, body }) => reviewCommunity(params.id, body.approve),
    {
      params: ID_PARAMS,
      body: ReviewCommunityBody,
      response: {
        200: OkResponse,
        ...ADMIN_ERRORS,
        404: ErrorBody,
        409: ErrorBody,
      },
      detail: { tags: [PLATFORM_TAG] },
    }
  )
  .post(
    "/platform/communities/:id/close",
    async ({ params }) => markCommunityClosed(params.id),
    {
      params: ID_PARAMS,
      response: { 200: OkResponse, ...ADMIN_ERRORS },
      detail: { tags: [PLATFORM_TAG] },
    }
  );

// Admin routes (the community's own admin) and the platform owner's routes.
export const communityAdminRoutes = new Elysia({ name: "communityAdminRoutes" })
  .use(viewerPlugin)
  .get(
    "/admin/community",
    async ({ viewer }) => {
      const admin = requireRole(viewer, ROLE.admin);
      const community = await communityById(admin.communityId);

      return {
        slug: community.slug,
        name: community.name,
        crest: crestOf(community.crest, community.id),
        crests: [...CRESTS],
        about: community.about,
        aboutDoc: aboutDocOf(community),
        discordUrl: community.discordUrl,
        gameInvite: community.gameInvite,
        listed: community.listed,
        publicState: publicStateOf(community),
      };
    },
    {
      response: { 200: AdminCommunity, ...ADMIN_ERRORS, 404: ErrorBody },
      detail: { tags: [ADMIN_TAG] },
    }
  )
  .put(
    "/admin/community",
    async ({ viewer, body }) => {
      const admin = requireRole(viewer, ROLE.admin);

      return updateCommunity(admin.communityId, body);
    },
    {
      body: UpdateCommunityBody,
      response: {
        200: UpdatedCommunity,
        400: ErrorBody,
        ...ADMIN_ERRORS,
        409: ErrorBody,
      },
      detail: { tags: [ADMIN_TAG] },
    }
  )
  .put(
    "/admin/community/rules",
    async ({ viewer, body }) => {
      const admin = requireRole(viewer, ROLE.admin);

      return saveCommunityRules(admin.communityId, body.rules);
    },
    {
      body: SaveRulesBody,
      response: { 200: SavedRules, 400: ErrorBody, ...ADMIN_ERRORS },
      detail: { tags: [ADMIN_TAG] },
    }
  )
  .post(
    "/admin/community/close",
    async ({ viewer }) =>
      closeCommunity(requireRole(viewer, ROLE.admin).communityId),
    {
      response: { 200: OkResponse, ...ADMIN_ERRORS, 409: ErrorBody },
      detail: { tags: [ADMIN_TAG] },
    }
  )
  .get(
    "/admin/join-requests",
    async ({ viewer }) =>
      joinRequestsOf(requireRole(viewer, ROLE.admin).communityId),
    {
      response: { 200: t.Array(JoinRequestRow), ...ADMIN_ERRORS },
      detail: { tags: [ADMIN_TAG] },
    }
  )
  .post(
    "/admin/join-requests/:id",
    async ({ viewer, params, body }) => {
      const admin = requireRole(viewer, ROLE.admin);

      return decideJoinRequest(
        admin.communityId,
        admin.id,
        params.id,
        body.accept
      );
    },
    {
      params: ID_PARAMS,
      body: DecideJoinRequestBody,
      response: {
        200: DecidedJoinRequest,
        ...ADMIN_ERRORS,
        404: ErrorBody,
        409: ErrorBody,
      },
      detail: { tags: [ADMIN_TAG] },
    }
  )
  .use(platformRoutes);
