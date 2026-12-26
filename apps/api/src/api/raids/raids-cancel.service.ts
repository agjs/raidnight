import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { and, desc, eq } from "drizzle-orm";
import { characterRows } from "./raids-availability.service";
import { toldUserIdsOf, whenOf, statusToRestore } from "./raids-cancel.utils";
import { raidDetail, signupsFor } from "./raids-detail.service";
import { type RaidRow } from "./raids-detail.types";
import { type IViewer } from "../../middleware/viewer.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { queueMessages } from "../../queues/notify";
import { nowMs } from "../../lib/time/now";
import { hasText } from "./raids-detail.utils";

/*
 * Cancelling a raid before it starts. Soft reserves and holds are freed, every player signed in or rostered
 * gets one notice, and the decision records who cancelled. A cancelled raid can be restored until it starts:
 * it goes back to the status it had, the players who were told get one notice, and freed reserves and holds
 * are not brought back.
 */
export async function tellList(raid: RaidRow): Promise<string[]> {
  const chars = await characterRows(raid.communityId);
  const signups = await signupsFor(raid, chars);
  const rostered = await db()
    .select({ characterId: schema.raidRoster.characterId })
    .from(schema.raidRoster)
    .where(eq(schema.raidRoster.raidId, raid.id));
  const rosteredChars = new Set(rostered.map((row) => row.characterId));
  const users = new Set<string>([
    ...signups
      .filter((entry) => entry.counted)
      .map((entry) => entry.character.userId),
    ...chars
      .filter((char) => rosteredChars.has(char.id))
      .map((char) => char.userId),
  ]);

  return [...users];
}

function assertCancellable(raid: RaidRow, now: number): void {
  if (raid.status === "done") {
    throw ApiErrors.conflict("this raid is over");
  }

  if (raid.status === "cancelled") {
    throw ApiErrors.conflict("this raid is already cancelled");
  }

  if (raid.startsAt.getTime() <= now) {
    throw ApiErrors.conflict("the raid has started and cannot be cancelled");
  }
}

// The players who still have this raid's card in Discord, without the ones already told.
async function cardsNotTold(raidId: string, toldIds: string[]) {
  const rows = await db()
    .select({ userId: schema.raidCards.userId })
    .from(schema.raidCards)
    .where(eq(schema.raidCards.raidId, raidId));

  return rows
    .map((row) => row.userId)
    .filter((userId) => !toldIds.includes(userId));
}

export async function cancelRaid(
  raid: RaidRow,
  actor: Pick<IViewer, "id" | "displayName">,
  now: number = nowMs(),
  why: string | null = null
) {
  assertCancellable(raid, now);

  const { def } = await raidDetail(raid);
  const name = def.name;
  const when = whenOf(raid);
  const userIds = await tellList(raid);
  const calledOff = hasText(why);

  await db().transaction(async (tx) => {
    await tx
      .update(schema.scheduledRaids)
      .set({ status: "cancelled", statusBeforeCancel: raid.status })
      .where(eq(schema.scheduledRaids.id, raid.id));
    await tx
      .delete(schema.softReserves)
      .where(eq(schema.softReserves.raidId, raid.id));
    await tx
      .delete(schema.itemHolds)
      .where(eq(schema.itemHolds.raidId, raid.id));
    await tx
      .update(schema.spotOffers)
      .set({ status: "expired", decidedAt: new Date(now) })
      .where(
        and(
          eq(schema.spotOffers.raidId, raid.id),
          eq(schema.spotOffers.status, "open")
        )
      );
    await tx.insert(schema.decisions).values({
      raidId: raid.id,
      kind: "raid-cancelled",
      record: {
        title: calledOff
          ? `${name} was called off`
          : `${name} was cancelled by ${actor.displayName}`,
        rules: [
          calledOff
            ? `Called off: ${why}`
            : `Cancelled before the start, at ${when}`,
          `${userIds.length} players were told; soft reserves and holds were released`,
        ],
        cancelledBy: actor.displayName,
        told: userIds.length,
        toldUserIds: userIds,
      },
    });
  });

  void auditLogService.record({
    userId: actor.id,
    communityId: raid.communityId,
    action: AUDIT_ACTIONS.RAID_CANCELLED,
    resource: `raid:${raid.id}`,
    metadata: { told: userIds.length },
  });

  await queueMessages(
    userIds.map((userId) => ({
      userId,
      kind: "raid-cancelled",
      raidId: raid.id,
      payload: { by: actor.displayName, why },
      text: calledOff
        ? `${name} on ${when} is called off: ${why}. You are free then; your soft reserves and holds for it are released.`
        : `${name} on ${when} has been cancelled by ${actor.displayName}. Your soft reserves and holds for it are released.`,
    }))
  );
  // everyone else who was asked still has the question on Discord: it changes where it is, without a new message
  const cardUsers = await cardsNotTold(raid.id, userIds);

  await queueMessages(
    cardUsers.map((userId) => ({
      userId,
      kind: "raid-card",
      raidId: raid.id,
      text: `${name} was cancelled.`,
    }))
  );

  return { ok: true as const, told: userIds.length };
}

/*
 * Restores a cancelled raid that has not started. Those told about the cancel get one notice; freed reserves and
 * holds are not brought back, and the notice says so.
 */
export async function restoreRaid(
  raid: RaidRow,
  actor: Pick<IViewer, "id" | "displayName">,
  now: number = nowMs()
) {
  if (raid.status !== "cancelled") {
    throw ApiErrors.conflict("this raid is not cancelled");
  }

  if (raid.startsAt.getTime() <= now) {
    throw ApiErrors.conflict("the raid has started and cannot be restored");
  }

  const back = statusToRestore(raid);
  const { def } = await raidDetail(raid);
  const name = def.name;
  const when = whenOf(raid);
  const userIds = await toldAtCancel(raid);

  await db().transaction(async (tx) => {
    await tx
      .update(schema.scheduledRaids)
      .set({ status: back, statusBeforeCancel: null })
      .where(eq(schema.scheduledRaids.id, raid.id));
    await tx.insert(schema.decisions).values({
      raidId: raid.id,
      kind: "raid-restored",
      record: {
        title: `${name} was restored by ${actor.displayName}`,
        rules: [
          `Restored before the start, at ${when}`,
          `${userIds.length} players were told it is back on; soft reserves and holds that were freed are not brought back`,
        ],
        restoredBy: actor.displayName,
        told: userIds.length,
      },
    });
  });

  // the players who were not told about the cancel get their question back where it was
  const cardUsers = await cardsNotTold(raid.id, userIds);

  await queueMessages(
    cardUsers.map((userId) => ({
      userId,
      kind: "raid-card",
      raidId: raid.id,
      text: `${name} is back on.`,
    }))
  );
  await queueMessages(
    userIds.map((userId) => ({
      userId,
      kind: "raid-restored",
      raidId: raid.id,
      payload: { by: actor.displayName },
      text: `${name} on ${when} is back on, restored by ${actor.displayName}. Your soft reserves and holds were not brought back: pick your reserves again.`,
    }))
  );

  return { ok: true as const, status: back, told: userIds.length };
}

// Who the latest cancel told; a record without that list means the players are worked out again.
async function toldAtCancel(raid: RaidRow): Promise<string[]> {
  const [cancel] = await db()
    .select({ record: schema.decisions.record })
    .from(schema.decisions)
    .where(
      and(
        eq(schema.decisions.raidId, raid.id),
        eq(schema.decisions.kind, "raid-cancelled")
      )
    )
    .orderBy(desc(schema.decisions.id))
    .limit(1);

  return toldUserIdsOf(cancel?.record) ?? (await tellList(raid));
}
