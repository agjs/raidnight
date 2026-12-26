import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { and, asc, eq, gt, lt } from "drizzle-orm";

import {
  cancelRaid,
  getSetting,
  raidById,
  raidDetail,
  restoreRaid,
  statusToRestore,
  tellList,
} from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { reservesLocked } from "../../lib/reserves/reserves";
import { nowMs } from "../../lib/time/now";
import { type Member } from "../../middleware/viewer.types";
import { playersWithoutPicks } from "../../queues/handlers";
import { enqueue } from "../../queues/runner";
import { CANCELLED_LOOKAHEAD_MS } from "./lead.constants";
import { type ManageVerb, type ReservesAction } from "./lead.types";

// Only the raid's leader or an admin may change a raid's cancellation.
function requireLeaderOrAdmin(
  raid: { leaderUserId: string },
  actor: Member,
  verb: ManageVerb
): void {
  if (raid.leaderUserId !== actor.id && actor.role !== ROLE.admin) {
    throw ApiErrors.forbidden(
      `only the raid's leader or an admin can ${verb} it`
    );
  }
}

export async function setReservesLock(
  actor: Member,
  raidId: string,
  action: ReservesAction
) {
  const raid = await raidById(raidId, actor);
  const override: "locked" | "open" | null =
    action === "lock" ? "locked" : action === "open" ? "open" : null;

  await db()
    .update(schema.scheduledRaids)
    .set({ reservesLock: override })
    .where(eq(schema.scheduledRaids.id, raid.id));

  return {
    locked: reservesLocked({
      override,
      startsAt: raid.startsAt.getTime(),
      now: nowMs(),
    }),
    override,
  };
}

export async function remindReserves(actor: Member, raidId: string) {
  const raid = await raidById(raidId, actor);
  const { def } = await raidDetail(raid);
  const pending = await playersWithoutPicks(raid.id);
  const users = [...new Set(pending.map((player) => player.userId))];

  for (const userId of users) {
    await enqueue("notify", {
      userId,
      kind: "reserves-reminder",
      text: `Pick your soft reserves for ${def.name} before the raid starts.`,
      raidId: raid.id,
    });
  }

  return { queued: users.length };
}

export async function previewOfCancel(actor: Member, raidId: string) {
  const raid = await raidById(raidId, actor);

  requireLeaderOrAdmin(raid, actor, "cancel");

  const told = await tellList(raid);

  return { told: told.length };
}

export async function cancelLead(actor: Member, raidId: string) {
  const raid = await raidById(raidId, actor);

  requireLeaderOrAdmin(raid, actor, "cancel");

  const cancelled = await cancelRaid(raid, {
    id: actor.id,
    displayName: actor.displayName,
  });

  void auditLogService.record({
    userId: actor.id,
    communityId: raid.communityId,
    action: AUDIT_ACTIONS.LEAD_RAID_CANCELLED,
    resource: `raid:${raid.id}`,
    metadata: { role: actor.role },
  });

  return cancelled;
}

export async function restoreLead(actor: Member, raidId: string) {
  const raid = await raidById(raidId, actor);

  requireLeaderOrAdmin(raid, actor, "restore");

  return restoreRaid(raid, { id: actor.id, displayName: actor.displayName });
}

// Cancelled raids that have not started and are within 14 days: a leader sees their own, an admin sees all.
export async function listCancelledRaids(actor: Member) {
  const now = nowMs();
  const rows = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.communityId, actor.communityId),
        eq(schema.scheduledRaids.status, "cancelled"),
        gt(schema.scheduledRaids.startsAt, new Date(now)),
        lt(
          schema.scheduledRaids.startsAt,
          new Date(now + CANCELLED_LOOKAHEAD_MS)
        )
      )
    )
    .orderBy(asc(schema.scheduledRaids.startsAt));
  const mine = rows.filter(
    (row) => actor.role === ROLE.admin || row.leaderUserId === actor.id
  );

  return Promise.all(
    mine.map(async (row) => {
      const { def } = await raidDetail(row);

      return {
        id: row.id,
        name: def.name,
        startsAt: row.startsAt.toISOString(),
        restoresTo: statusToRestore(row),
      };
    })
  );
}

export async function raidSummary(actor: Member, raidId: string) {
  const raid = await raidById(raidId, actor);
  const picks = await db()
    .select({ characterId: schema.softReserves.characterId })
    .from(schema.softReserves)
    .where(eq(schema.softReserves.raidId, raid.id));
  const roster = await db()
    .select({ characterId: schema.raidRoster.characterId })
    .from(schema.raidRoster)
    .where(
      and(
        eq(schema.raidRoster.raidId, raid.id),
        eq(schema.raidRoster.benched, false)
      )
    );
  const plannedIds = roster.map((entry) => entry.characterId);
  const chosen = new Set(picks.map((pick) => pick.characterId));

  return {
    rostered: plannedIds.length,
    picked: plannedIds.filter((id) => chosen.has(id)).length,
    settings: await getSetting(actor.communityId, "overflowRatio", 0.3),
  };
}
