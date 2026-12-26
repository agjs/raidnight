import { and, eq, inArray, isNull } from "drizzle-orm";

import { refreshRoster } from "./lead-roster.service";
import { runRoster } from "./lead-roster-run.service";
import { escalateIfShort, shortageFor } from "./lead-shortage.service";
import { SETTLE_HOURS } from "./lead.constants";
import { type IPlanEntryRow } from "./lead.types";
import { canReopen } from "./lead.utils";
import { type RaidRow } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { HOUR_MS } from "../../lib/time/time.constants";
import { nowMs } from "../../lib/time/now";
import { queueMessages } from "../../queues/notify";
import { enqueue } from "../../queues/runner";

/** Plan entries grouped as boss id, then player id, then role: the shape a plan version stores. */
function lineupOf(
  entries: readonly IPlanEntryRow[]
): Record<string, Record<string, string>> {
  const bossIds = [...new Set(entries.map((entry) => entry.bossId))];

  return Object.fromEntries(
    bossIds.map((bossId) => [
      String(bossId),
      Object.fromEntries(
        entries
          .filter((entry) => entry.bossId === bossId)
          .map((entry) => [entry.characterId, entry.role])
      ),
    ])
  );
}

export async function settledAtOf(raidId: string): Promise<Date | null> {
  const [row] = await db()
    .select({ at: schema.scheduledRaids.settledAt })
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, raidId));

  return row?.at ?? null;
}

/** Keeps the line-up as it stands now as a new version, with why it changed. */
export async function recordVersion(
  raidId: string,
  reason: string,
  byUserId: string | null = null,
  evidence: Record<string, unknown> = {}
): Promise<number> {
  const entries = await db()
    .select({
      bossId: schema.planEntries.bossId,
      characterId: schema.planEntries.characterId,
      role: schema.planEntries.role,
    })
    .from(schema.planEntries)
    .where(eq(schema.planEntries.raidId, raidId));
  const roster = await db()
    .select({
      characterId: schema.raidRoster.characterId,
      benched: schema.raidRoster.benched,
    })
    .from(schema.raidRoster)
    .where(eq(schema.raidRoster.raidId, raidId));
  const last = await db()
    .select({ version: schema.planVersions.version })
    .from(schema.planVersions)
    .where(eq(schema.planVersions.raidId, raidId));
  const version = Math.max(0, ...last.map((row) => row.version)) + 1;

  await db()
    .insert(schema.planVersions)
    .values({
      raidId,
      version,
      reason,
      byUserId,
      record: {
        lineup: lineupOf(entries),
        standby: roster
          .filter((row) => row.benched)
          .map((row) => row.characterId),
        ...evidence,
      },
    });

  return version;
}

// A leader who settles a critically short line-up early has seen the shortage: that choice is recorded as proceeding.
async function recordProceedIfCritical(raid: RaidRow): Promise<void> {
  const shortage = await shortageFor(raid);

  if (shortage.level !== "critical") {
    return;
  }

  await db()
    .update(schema.scheduledRaids)
    .set({ shortChoice: "proceed" })
    .where(eq(schema.scheduledRaids.id, raid.id));
}

// The roster decision the last run saved, if any, so the version can point at it.
async function latestRosterDecision(raidId: string) {
  const rows = await db()
    .select({ record: schema.decisions.record })
    .from(schema.decisions)
    .where(
      and(
        eq(schema.decisions.raidId, raidId),
        eq(schema.decisions.kind, "roster")
      )
    )
    .limit(1);

  return rows.at(0);
}

/**
 * Settles a raid's line-up: plans it one last time, tells the players, and from then on keeps every place.
 * Run by the job booked for 24 hours before the start, or by a leader earlier. Does nothing when already settled.
 */
export async function settleRaid(
  raid: RaidRow,
  opts: { byUserId?: string | null; now?: number } = {}
): Promise<{ settled: boolean }> {
  const now = opts.now ?? nowMs();
  const byLeader = opts.byUserId ?? null;

  if (raid.status !== "confirmed") {
    return { settled: false };
  }

  if (raid.startsAt.getTime() <= now) {
    return { settled: false };
  }

  // one settlement, however many callers arrive together
  const claimed = await db()
    .update(schema.scheduledRaids)
    .set({ settledAt: new Date(now) })
    .where(
      and(
        eq(schema.scheduledRaids.id, raid.id),
        isNull(schema.scheduledRaids.settledAt)
      )
    )
    .returning({ id: schema.scheduledRaids.id });

  if (claimed.length === 0) {
    return { settled: false };
  }

  await runRoster(raid, { announce: true });
  const why = await latestRosterDecision(raid.id);

  await recordVersion(
    raid.id,
    byLeader !== null
      ? "Settled early by a leader"
      : `Settled ${SETTLE_HOURS} hours before the start`,
    byLeader,
    why ? { evidence: why.record } : {}
  );

  /*
   * A line-up that settles by itself critically short goes to the leaders with a deadline. A leader who settles it
   * early has the shortage in front of them: that is their choice to go ahead, and nobody is released by a clock.
   */
  if (byLeader !== null) {
    await recordProceedIfCritical(raid);
  } else {
    await escalateIfShort(raid, now);
  }

  return { settled: true };
}

/**
 * Undoes an early settlement: the line-up is provisional again and plans itself from the answers. It settles by
 * itself a day before the start, as it would have. Everyone on it has their card brought up to date.
 */
export async function reopenLineup(
  raid: RaidRow,
  byUserId: string,
  now: number = nowMs()
): Promise<void> {
  if (!canReopen(raid, now)) {
    throw ApiErrors.conflict("this line-up cannot be reopened");
  }

  const before = await db()
    .select({ userId: schema.characters.userId })
    .from(schema.raidRoster)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.raidRoster.characterId)
    )
    .where(eq(schema.raidRoster.raidId, raid.id));

  await db().transaction(async (tx) => {
    await tx
      .update(schema.scheduledRaids)
      .set({ settledAt: null, shortDeadline: null, shortChoice: null })
      .where(eq(schema.scheduledRaids.id, raid.id));
    // outcomes not sent yet (held overnight, say) would tell a place that is not final
    await tx
      .delete(schema.outbox)
      .where(
        and(
          eq(schema.outbox.raidId, raid.id),
          inArray(schema.outbox.kind, [
            "spot-offer",
            "raid-standby",
            "raid-short",
          ]),
          isNull(schema.outbox.sentAt)
        )
      );
    await tx
      .update(schema.spotOffers)
      .set({ status: "expired", decidedAt: new Date(now) })
      .where(
        and(
          eq(schema.spotOffers.raidId, raid.id),
          eq(schema.spotOffers.status, "open")
        )
      );
  });
  await refreshRoster({ ...raid, settledAt: null });
  await recordVersion(raid.id, "Reopened by a leader", byUserId);
  // the settle job booked when the time was set is still in the queue; book it again in case it has gone
  await enqueue(
    "settle",
    { raidId: raid.id },
    new Date(raid.startsAt.getTime() - SETTLE_HOURS * HOUR_MS)
  );
  const users = [...new Set(before.map((row) => row.userId))];

  await queueMessages(
    users.map((userId) => ({
      userId,
      kind: "raid-card",
      raidId: raid.id,
      text: "Your raid card was brought up to date.",
    }))
  );
}

/**
 * Ends a raid that has started: it becomes "done", which is what attendance records count, and every player in
 * the line-up is asked whether they came. Also run by the job booked for the raid's planned end; whichever comes
 * first does it, the other finds the raid already done and does nothing.
 */
export async function endRaid(
  raid: RaidRow,
  now: number = nowMs()
): Promise<{ asked: number } | null> {
  if (raid.status !== "confirmed") {
    return null;
  }

  if (raid.startsAt.getTime() > now) {
    throw ApiErrors.conflict("this raid has not started yet");
  }

  await db()
    .update(schema.scheduledRaids)
    .set({ status: "done" })
    .where(eq(schema.scheduledRaids.id, raid.id));
  const rostered = await db()
    .select({ userId: schema.characters.userId })
    .from(schema.raidRoster)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.raidRoster.characterId)
    )
    .where(
      and(
        eq(schema.raidRoster.raidId, raid.id),
        eq(schema.raidRoster.benched, false)
      )
    );
  const users = [...new Set(rostered.map((row) => row.userId))];

  for (const userId of users) {
    await enqueue("notify", {
      userId,
      kind: "attendance",
      text: "Did you attend the raid?",
      raidId: raid.id,
    });
  }

  return { asked: users.length };
}
