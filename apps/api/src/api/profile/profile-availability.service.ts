import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { and, asc, eq, gte } from "drizzle-orm";
import { OVERRIDE_LOOKBACK_DAYS } from "./profile.constants";
import { type IUsualSlot, type OverrideRow } from "./profile.types";
import { utcSlotToLocal } from "./profile.utils";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { nowMs } from "../../lib/time/now";
import {
  DAY_MINUTES,
  HOUR_MS,
  QUARTER_MINUTES,
  WEEKDAYS,
} from "../../lib/time/time.constants";
import { localParts, localSlotToUtc, slotKey } from "../../lib/time/time";
import { type IViewer } from "../../middleware/viewer.types";
import { scheduleWeeklyCheck } from "../../queues/weekly";

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

// The usual quarters of an hour a player keeps, as they fall on this week in their own zone.
export async function usualTimesOf(viewer: IViewer) {
  const rows = await db()
    .select()
    .from(schema.usualQuarters)
    .where(eq(schema.usualQuarters.userId, viewer.id));
  const slots = rows.map((row) =>
    utcSlotToLocal(viewer.timeZone, row.weekday, row.quarter, nowMs())
  );

  return {
    timeZone: viewer.timeZone,
    slots: slots.sort((left, right) =>
      left.weekday - right.weekday !== 0
        ? left.weekday - right.weekday
        : left.minute - right.minute
    ),
  };
}

/** Each local slot as its UTC weekday and quarter, one row per distinct slot. */
function utcSlotRows(userId: string, timeZone: string, slots: IUsualSlot[]) {
  const now = nowMs();
  const bySlot = new Map(
    slots.map((slot) => {
      const utc = localSlotToUtc(timeZone, slot.weekday, slot.minute, now);

      return [slotKey(utc.weekday, utc.quarter), { userId, ...utc }];
    })
  );

  return [...bySlot.values()];
}

export async function saveUsualTimes(viewer: IViewer, slots: IUsualSlot[]) {
  const rows = utcSlotRows(viewer.id, viewer.timeZone, slots);

  await db().transaction(async (tx) => {
    await tx
      .delete(schema.usualQuarters)
      .where(eq(schema.usualQuarters.userId, viewer.id));

    if (rows.length > 0) {
      await tx.insert(schema.usualQuarters).values(rows);
    }
  });
  await scheduleWeeklyCheck(viewer.id);

  return { ok: true, minutes: rows.length * QUARTER_MINUTES };
}

/** An override's date, as the player's own calendar day. */
function localDateOf(timeZone: string, startsAt: Date): string {
  const parts = localParts(timeZone, startsAt.getTime());

  return `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)}`;
}

/** A change's end as a minute of the day it started on: midnight is 1440, 01:15 the next morning is 1515. */
function untilMinute(timeZone: string, row: OverrideRow): number {
  const end = localParts(timeZone, row.endsAt.getTime());
  const minute = end.hour * 60 + end.minute;
  const sameDay =
    localDateOf(timeZone, row.endsAt) === localDateOf(timeZone, row.startsAt);

  return sameDay ? minute : minute + DAY_MINUTES;
}

function overrideView(timeZone: string, row: OverrideRow) {
  const start = localParts(timeZone, row.startsAt.getTime());

  return {
    id: row.id,
    available: row.available,
    date: localDateOf(timeZone, row.startsAt),
    from: start.hour * 60 + start.minute,
    until: untilMinute(timeZone, row),
    weekday: WEEKDAYS[start.weekday],
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
  };
}

// Overrides that have not ended a week ago, earliest first, shown in the player's own zone.
export async function overridesOf(viewer: IViewer) {
  const since = new Date(nowMs() - OVERRIDE_LOOKBACK_DAYS * 24 * HOUR_MS);
  const rows = await db()
    .select()
    .from(schema.availabilityOverrides)
    .where(
      and(
        eq(schema.availabilityOverrides.userId, viewer.id),
        gte(schema.availabilityOverrides.endsAt, since)
      )
    )
    .orderBy(asc(schema.availabilityOverrides.startsAt));

  return rows.map((row) => overrideView(viewer.timeZone, row));
}

export async function deleteOverride(viewer: IViewer, id: string) {
  await db()
    .delete(schema.availabilityOverrides)
    .where(
      and(
        eq(schema.availabilityOverrides.id, id),
        eq(schema.availabilityOverrides.userId, viewer.id)
      )
    );

  void auditLogService.record({
    userId: viewer.id,
    action: AUDIT_ACTIONS.AVAILABILITY_OVERRIDE_DELETED,
    resource: `availability_override:${id}`,
  });

  return { ok: true };
}
