import { Elysia, t } from "elysia";
import {
  BossDecisionBodySchema,
  BossDecisionResponse,
  BossRequestBodySchema,
  BossRequestResponse,
  EntryCheckResponse,
  GearCheckResponse,
  RaidLootResponse,
  RaidPageResponse,
  StandingBodySchema,
  StandingResponse,
} from "./raids.schemas";
import { characterOf } from "./raids-character.service";
import { raidById } from "./raids-detail.service";
import { recheckEntry } from "./raids-entry.service";
import { recheckGear } from "./raids-gear.service";
import { raidLootFor } from "./raids-loot.service";
import { raidPageFor } from "./raids-page.service";
import { decideBossRequest, requestBoss } from "../loot";
import { setStanding } from "../standing";
import { UUID } from "../../lib/ids/uuid";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

// The raid page, its loot list, standing, and boss requests.
export const raidPageRoutes = new Elysia({ name: "raidPageRoutes" })
  .use(viewerPlugin)
  .get(
    "/raids/:id",
    async ({ viewer, params }) => {
      const viewerMember = requireRole(viewer, ROLE.member);
      const raid = await raidById(params.id, viewer);

      return raidPageFor(viewerMember, raid);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: RaidPageResponse },
      detail: { tags: ["Raids"] },
    }
  )
  .get(
    "/raids/:id/loot",
    async ({ viewer, params }) => {
      const { viewerMember, char } = await characterOf(
        requireRole(viewer, ROLE.member)
      );
      const raid = await raidById(params.id, viewer);

      return raidLootFor(viewerMember, char, raid);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: RaidLootResponse },
      detail: { tags: ["Raids"] },
    }
  )
  .post(
    "/raids/:id/gear/check",
    async ({ viewer, params }) => {
      const { char } = await characterOf(requireRole(viewer, ROLE.member));

      await raidById(params.id, viewer);

      return recheckGear(char.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: GearCheckResponse },
      detail: {
        tags: ["Raids"],
        summary: "Read the viewer's equipment from the game again",
      },
    }
  )
  .post(
    "/gear/check",
    async ({ viewer }) => {
      const { char } = await characterOf(requireRole(viewer, ROLE.member));

      return recheckGear(char.id);
    },
    {
      response: { 200: GearCheckResponse },
      detail: {
        tags: ["Raids"],
        summary: "Read the viewer's equipment from the game again",
      },
    }
  )
  .post(
    "/raids/:id/standing",
    async ({ viewer, params, body }) => {
      const { viewerMember, char } = await characterOf(
        requireRole(viewer, ROLE.member)
      );
      const raid = await raidById(params.id, viewer);

      return setStanding(
        viewerMember.id,
        char,
        raid,
        body.answer,
        undefined,
        body.tentative ?? false
      );
    },
    {
      params: t.Object({ id: UUID }),
      body: StandingBodySchema,
      response: { 200: StandingResponse },
      detail: { tags: ["Raids"] },
    }
  )
  .post(
    "/raids/:id/entry/check",
    async ({ viewer, params }) => {
      const { char } = await characterOf(requireRole(viewer, ROLE.member));
      const raid = await raidById(params.id, viewer);

      return recheckEntry(raid.raidKey, char.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: EntryCheckResponse },
      detail: {
        tags: ["Raids"],
        summary: "Read the viewer's entry quests from the game again",
      },
    }
  )
  .post(
    "/raids/:id/requests",
    async ({ viewer, params, body }) => {
      const { char } = await characterOf(requireRole(viewer, ROLE.member));
      const raid = await raidById(params.id, viewer);

      return requestBoss(char, raid, body.bossPosition);
    },
    {
      params: t.Object({ id: UUID }),
      body: BossRequestBodySchema,
      response: { 200: BossRequestResponse },
      detail: { tags: ["Raids"] },
    }
  )
  .post(
    "/requests/:id/decision",
    async ({ viewer, params, body }) => {
      const viewerMember = requireRole(viewer, ROLE.leader);

      return decideBossRequest(params.id, body.approve, viewerMember);
    },
    {
      params: t.Object({ id: UUID }),
      body: BossDecisionBodySchema,
      response: { 200: BossDecisionResponse },
      detail: { tags: ["Raids"] },
    }
  );
