import { Elysia } from "elysia";
import {
  CandidatesResponseSchema,
  LineUpSettingsSchema,
  NudgeResponseSchema,
  PrioritiesResponseSchema,
  RaidParamsSchema,
  SaveLineUpSettingsResponseSchema,
  UnansweredResponseSchema,
} from "./web-lead.schemas";
import {
  lineUpSettingsOf,
  saveLineUpSettings,
} from "./web-lead-lineup.service";
import {
  candidatesOf,
  nudgeRaid,
  priorityOf,
  unansweredOf,
} from "./web-lead.service";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

export const webLeadRoutes = new Elysia({ name: "webLeadRoutes" })
  .use(viewerPlugin)
  // How many players have not answered for this raid, so the leader sees the number before nudging.
  .get(
    "/lead/raids/:id/unanswered",
    ({ viewer, params }) =>
      unansweredOf(requireRole(viewer, ROLE.leader), params.id),
    {
      params: RaidParamsSchema,
      response: { 200: UnansweredResponseSchema },
      detail: {
        tags: ["Web"],
        summary: "How many players have not answered a raid",
      },
    }
  )
  .post(
    "/lead/raids/:id/nudge",
    ({ viewer, params }) =>
      nudgeRaid(requireRole(viewer, ROLE.leader), params.id),
    {
      params: RaidParamsSchema,
      response: { 200: NudgeResponseSchema },
      detail: {
        tags: ["Web"],
        summary: "Ask the players who have not answered whether they can come",
      },
    }
  )
  .get(
    "/lead/raids/:id/priorities",
    ({ viewer, params }) =>
      priorityOf(requireRole(viewer, ROLE.leader), params.id),
    {
      params: RaidParamsSchema,
      response: { 200: PrioritiesResponseSchema },
      detail: {
        tags: ["Web"],
        summary: "The priority factors, weights and minimums for a raid",
      },
    }
  )
  .get(
    "/lead/raids/:id/candidates",
    ({ viewer, params }) =>
      candidatesOf(requireRole(viewer, ROLE.leader), params.id),
    {
      params: RaidParamsSchema,
      response: { 200: CandidatesResponseSchema },
      detail: {
        tags: ["Web"],
        summary: "Each counted player with their factor values for a raid",
      },
    }
  )
  .get(
    "/lead/line-up-settings",
    ({ viewer }) => lineUpSettingsOf(requireRole(viewer, ROLE.leader)),
    {
      response: { 200: LineUpSettingsSchema },
      detail: { tags: ["Web"], summary: "The line-up sizes and message texts" },
    }
  )
  .put(
    "/lead/line-up-settings",
    ({ viewer, body }) =>
      saveLineUpSettings(requireRole(viewer, ROLE.admin), body),
    {
      body: LineUpSettingsSchema,
      response: { 200: SaveLineUpSettingsResponseSchema },
      detail: {
        tags: ["Web"],
        summary: "Save the line-up sizes and message texts",
      },
    }
  );
