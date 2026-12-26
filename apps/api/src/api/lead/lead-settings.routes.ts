import { Elysia, t } from "elysia";

import {
  LEAD_ERRORS,
  LeadSettingsResponse,
  MINIMUMS,
  OkResponse,
  PresetCreatedResponse,
  PresetDefaultResponse,
  PresetListResponse,
  WEIGHTS,
} from "./lead.schemas";
import {
  addPreset,
  leadSettings,
  markDefaultPreset,
  presetList,
  removePreset,
  saveLeadSettings,
} from "./lead-settings.service";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

export const leadSettingsRoutes = new Elysia({
  name: "leadSettingsRoutes",
  prefix: "/api",
})
  .use(viewerPlugin)
  .get(
    "/lead/settings",
    async ({ viewer }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return leadSettings(actor);
    },
    {
      response: { 200: LeadSettingsResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .put(
    "/lead/settings",
    async ({ viewer, body }) => {
      const actor = requireRole(viewer, ROLE.admin);

      return saveLeadSettings(actor, body.values);
    },
    {
      body: t.Object({
        values: t.Record(t.String(), t.Union([t.Number(), t.String()])),
      }),
      response: { 200: OkResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .get(
    "/lead/presets",
    async ({ viewer }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return presetList(actor);
    },
    {
      response: { 200: PresetListResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/presets",
    async ({ viewer, body }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return addPreset(actor, body);
    },
    {
      body: t.Object({
        name: t.String({ minLength: 1, maxLength: 24 }),
        about: t.Optional(t.String()),
        weights: WEIGHTS,
        minimums: t.Optional(MINIMUMS),
      }),
      response: { 200: PresetCreatedResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .delete(
    "/lead/presets/:slug",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return removePreset(actor, params.slug);
    },
    {
      params: t.Object({ slug: t.String() }),
      response: { 200: OkResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/presets/:slug/default",
    async ({ viewer, params }) => {
      const actor = requireRole(viewer, ROLE.leader);

      return markDefaultPreset(actor, params.slug);
    },
    {
      params: t.Object({ slug: t.String() }),
      response: { 200: PresetDefaultResponse, ...LEAD_ERRORS },
      detail: { tags: ["Lead"] },
    }
  );
