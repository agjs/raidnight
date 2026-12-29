import { Elysia, t } from "elysia";

import {
  ADDON_ERRORS,
  AddonReportBody,
  AddonPlanResponse,
  AddonReportResponse,
  RaidAwardsResponse,
  RaidRecordResponse,
} from "./addon.schemas";
import { raidRecord } from "./addon-record.service";
import { addonPlan, addonReport, raidAwards } from "./addon.service";
import { raidById } from "../raids";
import { UUID } from "../../lib/ids/uuid";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

export const addonRoutes = new Elysia({ name: "addonRoutes", prefix: "/api" })
  .use(viewerPlugin)
  .get(
    "/lead/raids/:id/addon-plan",
    async ({ viewer, params }) => {
      requireRole(viewer, ROLE.helper);

      return addonPlan(await raidById(params.id, viewer));
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: AddonPlanResponse, ...ADDON_ERRORS },
      detail: { tags: ["Addon"] },
    }
  )
  // save: false reads the report and says what it would change; save: true makes the changes.
  .post(
    "/lead/raids/:id/addon-report",
    async ({ viewer, params, body }) => {
      const actor = requireRole(viewer, ROLE.helper);

      return addonReport(
        await raidById(params.id, viewer),
        body.text,
        body.save,
        actor.id
      );
    },
    {
      params: t.Object({ id: UUID }),
      body: AddonReportBody,
      response: { 200: AddonReportResponse, ...ADDON_ERRORS },
      detail: { tags: ["Addon"] },
    }
  )
  .get(
    "/raids/:id/awards",
    async ({ viewer, params }) => {
      requireRole(viewer, ROLE.member);

      return raidAwards(await raidById(params.id, viewer));
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: RaidAwardsResponse, ...ADDON_ERRORS },
      detail: { tags: ["Addon"] },
    }
  )
  // The record is open to every member of the community, as the awards are.
  .get(
    "/raids/:id/record",
    async ({ viewer, params }) => {
      requireRole(viewer, ROLE.member);

      return raidRecord(await raidById(params.id, viewer));
    },
    {
      params: t.Object({ id: UUID }),
      response: { 200: RaidRecordResponse, ...ADDON_ERRORS },
      detail: { tags: ["Addon"] },
    }
  );
