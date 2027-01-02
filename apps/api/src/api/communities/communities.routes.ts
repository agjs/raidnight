import { Elysia, t } from "elysia";
import { communityAdminRoutes } from "./communities-admin.routes";
import { joinWithInvite } from "./communities-invites.service";
import {
  invitationOf,
  joinWithRaidLink,
  raidLinkFor,
} from "./communities-raid-links.service";
import { askToJoin } from "./communities-join-requests.service";
import { communityPage } from "./communities-page.service";
import {
  recruitingFor,
  saveRecruiting,
} from "./communities-recruiting.service";
import {
  listedCommunities,
  myCommunityCards,
} from "./communities-cards.service";
import {
  communityById,
  createCommunity,
  raidWhere,
} from "./communities.service";
import {
  AskToJoinBody,
  CommunityCard,
  CommunityPage,
  CommunityRules,
  CreatedCommunity,
  CreatedRequest,
  CreateCommunityBody,
  ErrorBody,
  Invitation,
  JoinCodeParams,
  JoinedCommunity,
  MyCommunityCard,
  RaidLinkSlug,
  RaidWhere,
  Recruiting,
  SaveRecruitingBody,
  SLUG,
} from "./communities.schemas";
import { ApiErrors } from "../../lib/errors";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { UUID } from "../../lib/ids/uuid";
import {
  requireRole,
  requireUser,
  viewerPlugin,
} from "../../middleware/viewer";

const TAG = "Communities";

// Any signed-in person reaches these: the person is taken from the session before each handler runs.
const signedInRoutes = new Elysia()
  .use(viewerPlugin)
  .resolve(({ viewer }) => ({ user: requireUser(viewer) }))
  .get("/communities/mine", async ({ user }) => myCommunityCards(user.id), {
    response: { 200: t.Array(MyCommunityCard), 401: ErrorBody },
    detail: { tags: [TAG] },
  })
  .get("/communities", async ({ user }) => listedCommunities(user.id), {
    response: { 200: t.Array(CommunityCard), 401: ErrorBody },
    detail: { tags: [TAG] },
  })
  .post(
    "/communities",
    async ({ user, body }) => createCommunity(user.id, body.name),
    {
      body: CreateCommunityBody,
      response: {
        200: CreatedCommunity,
        400: ErrorBody,
        401: ErrorBody,
        409: ErrorBody,
      },
      detail: { tags: [TAG] },
    }
  )
  .post(
    "/communities/:slug/requests",
    async ({ user, params, body }) =>
      askToJoin(
        params.slug,
        { id: user.id, displayName: user.displayName },
        body ?? {}
      ),
    {
      params: SLUG,
      body: AskToJoinBody,
      response: {
        200: CreatedRequest,
        400: ErrorBody,
        401: ErrorBody,
        404: ErrorBody,
        409: ErrorBody,
      },
      detail: { tags: [TAG] },
    }
  )
  // A signed-in person opens an invite link: they join its community.
  .post(
    "/join/:code",
    async ({ user, params }) => {
      const joined = await joinWithInvite(user.id, params.code);

      if (!joined) {
        throw ApiErrors.notFound("this invite link does not work any more");
      }

      return joined;
    },
    {
      params: JoinCodeParams,
      response: { 200: JoinedCommunity, 401: ErrorBody, 404: ErrorBody },
      detail: { tags: [TAG] },
    }
  )
  // Where a raid lives, for links that only carry its id (the bot's messages). Members of its community only.
  .get(
    "/raids/:id/where",
    async ({ user, params }) => raidWhere(user.id, params.id),
    {
      params: t.Object({ id: UUID }),
      response: { 200: RaidWhere, 401: ErrorBody, 404: ErrorBody },
      detail: { tags: [TAG] },
    }
  )
  /*
   * A raid's own link is an invitation to its community while the raid is open. This is what the invited person
   * is shown before joining: the same as an invite link shows, and nothing when the link does not invite them.
   */
  .get(
    "/raids/:id/invitation",
    async ({ user, params, query }) => {
      const community = await raidLinkFor(
        user.id,
        params.id,
        query.slug ?? null
      );

      if (community === null) {
        return { valid: false as const, reason: "invalid" as const, community };
      }

      return {
        valid: true as const,
        reason: null,
        community: await invitationOf(community),
      };
    },
    {
      params: t.Object({ id: UUID }),
      query: RaidLinkSlug,
      response: { 200: Invitation, 401: ErrorBody },
      detail: { tags: [TAG] },
    }
  )
  // A signed-in person accepts the invitation of a raid's link: they join the raid's community.
  .post(
    "/raids/:id/join",
    async ({ user, params, body }) => {
      const joined = await joinWithRaidLink(
        user.id,
        params.id,
        body?.slug ?? null
      );

      if (!joined) {
        throw ApiErrors.notFound("this raid link does not invite any more");
      }

      return joined;
    },
    {
      params: t.Object({ id: UUID }),
      body: t.Optional(RaidLinkSlug),
      response: { 200: JoinedCommunity, 401: ErrorBody, 404: ErrorBody },
      detail: { tags: [TAG] },
    }
  );

// Routes any signed-in person, or a member of the community, can reach. Admin and platform routes sit in communities-admin.routes.ts.
export const communityRoutes = new Elysia({
  name: "communityRoutes",
  prefix: "/api",
})
  .use(viewerPlugin)
  .use(communityAdminRoutes)
  // The community's rules: every member reads them, an admin writes them.
  .get(
    "/community/rules",
    async ({ viewer }) => {
      const member = requireRole(viewer, ROLE.member);
      const community = await communityById(member.communityId);

      return {
        rules: community.rules ?? null,
        updatedAt: community.rulesUpdatedAt?.toISOString() ?? null,
      };
    },
    {
      response: {
        200: CommunityRules,
        401: ErrorBody,
        403: ErrorBody,
        404: ErrorBody,
      },
      detail: { tags: [TAG] },
    }
  )
  // Which classes and roles the community looks for: a leader chooses, its page shows it.
  .get(
    "/lead/recruiting",
    async ({ viewer }) => recruitingFor(requireRole(viewer, ROLE.leader)),
    {
      response: {
        200: Recruiting,
        401: ErrorBody,
        403: ErrorBody,
        404: ErrorBody,
      },
      detail: { tags: [TAG] },
    }
  )
  .put(
    "/lead/recruiting",
    async ({ viewer, body }) =>
      saveRecruiting(requireRole(viewer, ROLE.leader), body),
    {
      body: SaveRecruitingBody,
      response: {
        200: Recruiting,
        400: ErrorBody,
        401: ErrorBody,
        403: ErrorBody,
        404: ErrorBody,
      },
      detail: { tags: [TAG] },
    }
  )
  /*
   * Public on purpose: a community's page is the link people send to someone who might join. A community that is
   * not public answers 404 to everyone but its members.
   */
  .get(
    "/communities/:slug",
    async (context) =>
      communityPage(context.params.slug, context.viewer?.id ?? null),
    {
      params: SLUG,
      response: { 200: CommunityPage, 404: ErrorBody },
      detail: { tags: [TAG] },
    }
  )
  // Signed in only from here on: the person is taken from the session before each handler runs.
  .use(signedInRoutes);
