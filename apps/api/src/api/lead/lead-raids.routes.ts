import { Elysia, t } from "elysia";

import {
  CancelledListResponse,
  CancelPreviewResponse,
  CancelResponse,
  LEAD_ERRORS,
  RaidCreatedResponse,
  RaidTimesResponse,
  RestoreResponse,
  StartsAtResponse,
  StartTimesResponse,
} from "./lead.schemas";
import {
  cancelLead,
  previewOfCancel,
  listCancelledRaids,
  restoreLead,
} from "./lead-raid-actions.service";
import {
  confirmLeadRaid,
  raidTimes,
  startTimes,
} from "./lead-schedule.service";
import { proposeRaid } from "./lead.service";
import { defaultGearMinOf, gearStepFrom } from "./lead-gear.service";
import { UUID } from "../../lib/ids/uuid";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

export const leadRaidsRoutes = new Elysia({
  name: "leadRaidsRoutes",
  prefix: "/api",
})
  .use(viewerPlugin)
  .post(
    "/lead/raids",
    async ({ viewer, body }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return proposeRaid({
        communityId: actor.communityId,
        raidKey: body.raidKey,
        leaderUserId: actor.id,
        leaderTz: actor.timeZone,
        lengthHours: body.lengthHours ?? null,
        options: body.options ?? 1,
        startsAt: body.startsAt ?? null,
        // not said: the bar of the leader's default preset, the way a new raid has always taken its defaults
        gearMin:
          body.gearMin === undefined
            ? await defaultGearMinOf(actor.defaultPresetSlug)
            : gearStepFrom(body.gearMin),
      });
    },
    {
      body: t.Object({
        raidKey: t.String(),
        // left out when the leader does not know how long it runs
        lengthHours: t.Optional(
          t.Nullable(t.Integer({ minimum: 1, maximum: 12 }))
        ),
        options: t.Optional(t.Integer({ minimum: 1, maximum: 3 })),
        // the start the leader picked; with it the raid is confirmed at once
        startsAt: t.Optional(t.Nullable(t.Number())),
        // the gear bar: the score of one of the named steps, null for none; left out: the leader's default
        gearMin: t.Optional(t.Nullable(t.Number())),
      }),
      response: { 200: RaidCreatedResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  // The best evenings for a raid that is not started yet, from players' usual times: what the start drawer offers.
  .get(
    "/lead/start-times",
    async ({ viewer, query }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return startTimes(actor, query);
    },
    {
      query: t.Object({
        raidKey: t.String(),
        hours: t.Optional(t.String()),
        except: t.Optional(t.String()),
      }),
      response: { 200: StartTimesResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .get(
    "/lead/raids/:id/times",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return raidTimes(actor, params.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: RaidTimesResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/confirm",
    async ({ viewer, params, body }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return confirmLeadRaid(actor, params.id, body.startsAt);
    },
    {
      params: t.Object({ id: UUID }),
      body: t.Object({ startsAt: t.Optional(t.Number()) }),
      response: { 200: StartsAtResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .get(
    "/lead/raids/:id/cancel-preview",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return previewOfCancel(actor, params.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: CancelPreviewResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/cancel",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return cancelLead(actor, params.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: CancelResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/restore",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return restoreLead(actor, params.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: RestoreResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  // Cancelled raids that have not started and are within 14 days: a leader sees their own, an admin sees all.
  .get(
    "/lead/cancelled",
    async ({ viewer }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return listCancelledRaids(actor);
    },
    {
      response: { 200: CancelledListResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  );
