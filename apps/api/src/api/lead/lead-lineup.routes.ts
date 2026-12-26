import { Elysia, t } from "elysia";

import {
  EndRaidResponse,
  LEAD_ERRORS,
  MINIMUMS,
  OkResponse,
  PrioritiesResponse,
  ReadinessResponse,
  RemindResponse,
  ReservesLockResponse,
  RosterRunResponse,
  SettleResponse,
  SummaryResponse,
  WEIGHTS,
} from "./lead.schemas";
import { readinessOf } from "./lead-readiness.service";
import {
  endLeadRaid,
  proceedShortLead,
  reopenLeadLineup,
  settleLeadRaid,
} from "./lead-lineup.service";
import { planRaid, setPriorities } from "./lead-priorities.service";
import {
  raidSummary,
  remindReserves,
  setReservesLock,
} from "./lead-raid-actions.service";
import { UUID } from "../../lib/ids/uuid";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

export const leadLineupRoutes = new Elysia({
  name: "leadLineupRoutes",
  prefix: "/api",
})
  .use(viewerPlugin)
  .post(
    "/lead/raids/:id/priorities",
    async ({ viewer, params, body }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return setPriorities(actor, params.id, body);
    },
    {
      params: t.Object({ id: UUID }),
      body: t.Object({
        presetSlug: t.Optional(t.String()),
        weights: t.Optional(WEIGHTS),
        minimums: t.Optional(MINIMUMS),
      }),
      response: { 200: PrioritiesResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/plan",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return planRaid(actor, params.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: RosterRunResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/reserves-lock",
    async ({ viewer, params, body }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return setReservesLock(actor, params.id, body.action);
    },
    {
      params: t.Object({ id: UUID }),
      body: t.Object({
        action: t.Union([
          t.Literal("lock"),
          t.Literal("open"),
          t.Literal("auto"),
        ]),
      }),
      response: { 200: ReservesLockResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/remind",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return remindReserves(actor, params.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: RemindResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  // Ending a raid that has started: attendance opens and each player in the line-up is asked whether they came.
  .post(
    "/lead/raids/:id/end",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return endLeadRaid(actor, params.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: EndRaidResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  // A leader settles the line-up before the automatic time: places are kept from then on.
  .post(
    "/lead/raids/:id/settle",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return settleLeadRaid(actor, params.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: SettleResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  // Undoes an early settlement, while the automatic settle time is still ahead.
  .post(
    "/lead/raids/:id/reopen",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return reopenLeadLineup(actor, params.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: OkResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  // A line-up that settled critically short: a leader chooses to run it anyway, so the deadline releases nobody.
  .post(
    "/lead/raids/:id/proceed-short",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return proceedShortLead(actor, params.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: OkResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .get(
    "/lead/raids/:id/readiness",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return readinessOf(actor, params.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: ReadinessResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .get(
    "/lead/raids/:id/summary",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.helper);

      return raidSummary(actor, params.id);
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: SummaryResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  );
