import { and, eq } from "drizzle-orm";
import { queueWeeklyCheck } from "../api/raids";
import { db } from "../clients/postgres/connection";
import * as schema from "../clients/postgres/schema";
import { nowMs } from "../lib/time/now";
import { nextWeekdayAt } from "../lib/time/time";
import { enqueue } from "./runner";

export const WEEKLY_CHECK_HOUR = 8;

export const WEEKLY_CHECK_KIND = "weekly-check-user";

// Books the player's next Monday check unless one is already queued for them.
export async function scheduleWeeklyCheck(
  userId: string,
  now: number = nowMs()
): Promise<string | null> {
  const [user] = await db()
    .select({ timeZone: schema.users.timeZone })
    .from(schema.users)
    .where(eq(schema.users.id, userId));

  if (!user) {
    return null;
  }

  const queuedChecks = await db()
    .select({ id: schema.jobs.id, payload: schema.jobs.payload })
    .from(schema.jobs)
    .where(
      and(
        eq(schema.jobs.kind, WEEKLY_CHECK_KIND),
        eq(schema.jobs.status, "queued")
      )
    );
  const pending = queuedChecks.find((job) => job.payload.userId === userId);

  return pending === undefined
    ? enqueue(
        WEEKLY_CHECK_KIND,
        { userId },
        new Date(nextWeekdayAt(user.timeZone, now, 0, WEEKLY_CHECK_HOUR))
      )
    : pending.id;
}

// Every player with usual times gets a booked check (run at start-up, so existing players are covered).
export async function ensureWeeklyChecks(
  now: number = nowMs()
): Promise<number> {
  const rows = await db()
    .selectDistinct({ userId: schema.usualQuarters.userId })
    .from(schema.usualQuarters);

  for (const row of rows) {
    await scheduleWeeklyCheck(row.userId, now);
  }

  return rows.length;
}

// The job: queue the check for the player, then book next week's.
export async function runWeeklyCheckFor(
  userId: string,
  now: number = nowMs()
): Promise<void> {
  await queueWeeklyCheck(userId);
  await scheduleWeeklyCheck(userId, now);
}
