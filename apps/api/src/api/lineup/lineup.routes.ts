import { Elysia } from "elysia";

import {
  CHANGE_BODY,
  CHANGE_RESPONSE,
  LINEUP_ERRORS,
  OPTIONS_BODY,
  OPTIONS_RESPONSE,
  RAID_PARAMS,
  UNDO_BODY,
  UNDO_RESPONSE,
} from "./lineup.schemas";
import { applyChange, undoChange } from "./lineup.service";
import { loadEditor } from "./lineup-editor.service";
import { askFrom, isLeader } from "./lineup-ask.utils";
import { optionsForPlayer, swapPreview } from "./lineup-options.utils";
import { raidById } from "../raids";
import { ApiErrors } from "../../lib/errors";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";
import { type IViewer } from "../../middleware/viewer.types";

async function openRaid(id: string, viewer: IViewer | null | undefined) {
  const raid = await raidById(id, viewer ?? null);

  if (raid.status === "done") {
    throw ApiErrors.conflict("this raid is over");
  }

  return raid;
}

export const lineupRoutes = new Elysia({ name: "lineupRoutes", prefix: "/api" })
  .use(viewerPlugin)
  .post(
    "/lead/raids/:id/lineup/options",
    async ({ viewer, params, body }) => {
      const member = requireRole(viewer, ROLE.helper);
      const raid = await openRaid(params.id, viewer);
      const ed = await loadEditor(raid);
      const leader = isLeader(member);
      const later = body.later ?? false;

      if (body.withCharacterId === undefined) {
        return {
          options: optionsForPlayer(
            ed,
            body.bossPosition,
            body.characterId,
            later,
            !leader
          ),
        };
      }

      if (!leader) {
        throw ApiErrors.forbidden(
          "helpers can only move players between groups"
        );
      }

      const swap = swapPreview(
        ed,
        body.bossPosition,
        body.characterId,
        body.withCharacterId,
        later
      );

      return { options: swap ? [swap] : [] };
    },
    {
      params: RAID_PARAMS,
      body: OPTIONS_BODY,
      response: { 200: OPTIONS_RESPONSE, ...LINEUP_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/lineup/change",
    async ({ viewer, params, body }) => {
      const member = requireRole(viewer, ROLE.helper);
      const raid = await openRaid(params.id, viewer);
      const ask = askFrom(body.action, isLeader(member));

      return applyChange(
        raid,
        { id: member.id, name: member.displayName },
        body.bossPosition,
        body.characterId,
        ask,
        body.later ?? false
      );
    },
    {
      params: RAID_PARAMS,
      body: CHANGE_BODY,
      response: { 200: CHANGE_RESPONSE, ...LINEUP_ERRORS },
      detail: { tags: ["Lead"] },
    }
  )
  .post(
    "/lead/raids/:id/lineup/undo",
    async ({ viewer, params, body }) => {
      const member = requireRole(viewer, ROLE.helper);
      const raid = await openRaid(params.id, viewer);

      return undoChange(
        raid,
        { id: member.id, name: member.displayName },
        body.entries,
        isLeader(member)
      );
    },
    {
      params: RAID_PARAMS,
      body: UNDO_BODY,
      response: { 200: UNDO_RESPONSE, ...LINEUP_ERRORS },
      detail: { tags: ["Lead"] },
    }
  );
