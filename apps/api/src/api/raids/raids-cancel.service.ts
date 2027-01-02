import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { characterRows } from "./raids-availability.service";
import {
  CANCEL_KEEPS,
  RESTORE_BACK,
  RESTORE_NONE,
} from "./raids-cancel.constants";
import { type IKept } from "./raids-cancel.types";
import {
  keptDate,
  keptOf,
  moreThanOnce,
  toldUserIdsOf,
  validKept,
  whenOf,
  statusToRestore,
} from "./raids-cancel.utils";
import { itemsLeftIn } from "./raids-loot.service";
import { laterNight } from "./raids-nights.service";
import { otherTeamOf } from "./raids-teams.service";
import { raidDetail, signupsFor } from "./raids-detail.service";
import { type RaidRow } from "./raids-detail.types";
import { type IViewer } from "../../middleware/viewer.types";
import { db, type ITransaction } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { queueMessages } from "../../queues/notify";
import { nowMs } from "../../lib/time/now";

/*
 * Cancelling a raid before it starts. Its soft reserves and holds leave their tables, so nothing counts or shows
 * them while it is cancelled, and are kept in the cancel's decision record. Every player signed in or rostered
 * gets one notice, and the decision records who cancelled. A cancelled raid can be restored until it starts:
 * it goes back to the status it had, with its answers and line-up (never removed), and the kept reserves and
 * holds that are still valid are put back. The players who were told get one notice.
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

// The raid's soft reserves and holds as they stand, in the order they were made.
async function keptNow(raidId: string): Promise<IKept> {
  const reserves = await db()
    .select()
    .from(schema.softReserves)
    .where(eq(schema.softReserves.raidId, raidId))
    .orderBy(asc(schema.softReserves.createdAt));
  const holds = await db()
    .select()
    .from(schema.itemHolds)
    .where(eq(schema.itemHolds.raidId, raidId))
    .orderBy(asc(schema.itemHolds.createdAt));

  return {
    reserves: reserves.map((row) => ({
      characterId: row.characterId,
      itemId: row.itemId,
      at: row.createdAt.toISOString(),
      ...moreThanOnce(row.times),
    })),
    holds: holds.map((row) => ({
      itemId: row.itemId,
      characterId: row.characterId,
      reason: row.reason,
      setByUserId: row.setByUserId,
      at: row.createdAt.toISOString(),
    })),
  };
}

/*
 * One team of two is cancelled, so the other is one raid again: whoever waited beside the teams is back in it, and
 * a Team B whose Team A is off stands on its own.
 */
async function standAlone(
  tx: ITransaction,
  cancelled: RaidRow,
  other: RaidRow
): Promise<void> {
  await tx
    .update(schema.raidAnswers)
    .set({ setAside: false })
    .where(eq(schema.raidAnswers.raidId, other.id));

  if (cancelled.splitFromId === null) {
    await tx
      .update(schema.scheduledRaids)
      .set({ splitFromId: null })
      .where(eq(schema.scheduledRaids.id, other.id));
  }
}

export async function cancelRaid(
  raid: RaidRow,
  actor: Pick<IViewer, "id" | "displayName">,
  now: number = nowMs()
) {
  assertCancellable(raid, now);

  const { def } = await raidDetail(raid);
  const name = def.name;
  const when = whenOf(raid);
  const userIds = await tellList(raid);
  const kept = await keptNow(raid.id);
  const other = await otherTeamOf(raid);

  await db().transaction(async (tx) => {
    await tx
      .update(schema.scheduledRaids)
      .set({ status: "cancelled", statusBeforeCancel: raid.status })
      .where(eq(schema.scheduledRaids.id, raid.id));

    if (other !== null) {
      await standAlone(tx, raid, other);
    }

    // kept in the decision record below: a restore puts them back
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
        title: `${name} was cancelled by ${actor.displayName}`,
        rules: [
          `Cancelled before the start, at ${when}`,
          `${userIds.length} players were told; soft reserves and holds are kept for a restore`,
        ],
        cancelledBy: actor.displayName,
        told: userIds.length,
        toldUserIds: userIds,
        kept,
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
      payload: { by: actor.displayName, kept: true },
      text: `${name} on ${when} has been cancelled by ${actor.displayName}. ${CANCEL_KEEPS}`,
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

// The reserves and holds the latest cancel kept that are still valid now.
async function keptToRestore(raid: RaidRow, record: unknown): Promise<IKept> {
  const kept = keptOf(record);

  if (kept.reserves.length === 0 && kept.holds.length === 0) {
    return kept;
  }

  const chars = await characterRows(raid.communityId);
  const items = await itemsLeftIn(raid);
  const setters = [...new Set(kept.holds.map((hold) => hold.setByUserId))];
  const users =
    setters.length === 0
      ? []
      : await db()
          .select({ id: schema.users.id })
          .from(schema.users)
          .where(inArray(schema.users.id, setters));

  return validKept(kept, {
    characterIds: new Set(chars.map((char) => char.id)),
    itemIds: new Set(items.map((item) => item.id)),
    userIds: new Set(users.map((user) => user.id)),
    reserveLimit: raid.reserveLimit,
  });
}

// The users who get a reserve or a hold back.
async function usersOfKept(raid: RaidRow, kept: IKept): Promise<Set<string>> {
  const ids = new Set(
    [...kept.reserves, ...kept.holds].map((entry) => entry.characterId)
  );
  const chars = ids.size === 0 ? [] : await characterRows(raid.communityId);

  return new Set(
    chars.filter((char) => ids.has(char.id)).map((char) => char.userId)
  );
}

/*
 * Restores a cancelled raid that has not started: its status, and the soft reserves and holds its cancel kept, as
 * far as they are still valid. A cancel record without kept rows has none to bring back. Those told about
 * the cancel get one notice that says which of the two is true for them.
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

  if (
    raid.continuesRaidId !== null &&
    (await laterNight(raid.continuesRaidId)) !== null
  ) {
    throw ApiErrors.conflict(
      "the raid already continues on another night, so this one cannot be restored"
    );
  }

  // a second team has no life of its own: its players went back or elsewhere, so it is made by splitting again
  if (raid.splitFromId !== null) {
    throw ApiErrors.conflict(
      "a second team is not restored: split the raid again"
    );
  }

  const back = statusToRestore(raid);
  const { def } = await raidDetail(raid);
  const name = def.name;
  const when = whenOf(raid);
  const record = await cancelRecordOf(raid);
  const userIds = toldUserIdsOf(record) ?? (await tellList(raid));
  const kept = await keptToRestore(raid, record);
  const gotBack = await usersOfKept(raid, kept);

  await db().transaction(async (tx) => {
    await tx
      .update(schema.scheduledRaids)
      .set({ status: back, statusBeforeCancel: null })
      .where(eq(schema.scheduledRaids.id, raid.id));

    if (kept.holds.length > 0) {
      await tx
        .insert(schema.itemHolds)
        .values(
          kept.holds.map((hold) => ({
            raidId: raid.id,
            itemId: hold.itemId,
            characterId: hold.characterId,
            reason: hold.reason,
            setByUserId: hold.setByUserId,
            createdAt: keptDate(hold.at, now),
          }))
        )
        .onConflictDoNothing();
    }

    if (kept.reserves.length > 0) {
      await tx
        .insert(schema.softReserves)
        .values(
          kept.reserves.map((reserve) => ({
            raidId: raid.id,
            characterId: reserve.characterId,
            itemId: reserve.itemId,
            times: reserve.times ?? 1,
            createdAt: keptDate(reserve.at, now),
          }))
        )
        .onConflictDoNothing();
    }

    await tx.insert(schema.decisions).values({
      raidId: raid.id,
      kind: "raid-restored",
      record: {
        title: `${name} was restored by ${actor.displayName}`,
        rules: [
          `Restored before the start, at ${when}`,
          `${userIds.length} players were told it is back on; ${kept.reserves.length} soft reserves and ${kept.holds.length} holds were brought back`,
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
      payload: { by: actor.displayName, back: gotBack.has(userId) },
      text: `${name} on ${when} is back on, restored by ${actor.displayName}. ${gotBack.has(userId) ? RESTORE_BACK : RESTORE_NONE}`,
    }))
  );

  return { ok: true as const, status: back, told: userIds.length };
}

// The latest cancel's decision record: who it told, and the reserves and holds it kept.
async function cancelRecordOf(raid: RaidRow): Promise<unknown> {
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

  return cancel?.record;
}
