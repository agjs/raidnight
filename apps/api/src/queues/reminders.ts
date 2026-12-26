import { and, eq } from "drizzle-orm";
import { db } from "../clients/postgres/connection";
import * as schema from "../clients/postgres/schema";
import { uuidOf } from "../lib/ids/ids";
import { nowMs } from "../lib/time/now";
import { enqueue } from "./runner";

const HOUR_MS = 3_600_000;
// A reminder is sent when its time is near; a raid that was moved keeps the old reminders booked.
const REMINDER_WINDOW_MS = 30 * 60_000;

// 24 hours and 1 hour before a confirmed raid: each player counted in gets a reminder.
export async function sendReminder(
  payload: Record<string, unknown>
): Promise<void> {
  const when = String(payload.when);
  const [raid] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, uuidOf(payload.raidId)));

  if (raid?.status !== "confirmed") {
    return;
  }

  // a raid that was moved keeps the reminders booked for its old time: only the one due now is sent
  const dueAt = raid.startsAt.getTime() - (when === "24h" ? 24 : 1) * HOUR_MS;

  if (Math.abs(nowMs() - dueAt) > REMINDER_WINDOW_MS) {
    return;
  }

  const userIds = await rosteredUserIds(raid.id);
  const [definition] = await db()
    .select()
    .from(schema.raids)
    .where(eq(schema.raids.key, raid.raidKey));
  const raidName = definition?.name ?? "Raid";
  const text =
    when === "24h"
      ? `${raidName} is in 24 hours. Read up on the bosses you play.`
      : `${raidName} starts in one hour.`;

  for (const userId of userIds) {
    await enqueue("notify", {
      userId,
      kind: `reminder-${when}`,
      text,
      raidId: raid.id,
    });
  }
}

// The players of a raid's roster who are not benched, each once.
async function rosteredUserIds(raidId: string): Promise<string[]> {
  const rostered = await db()
    .select({ userId: schema.characters.userId })
    .from(schema.raidRoster)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.raidRoster.characterId)
    )
    .where(
      and(
        eq(schema.raidRoster.raidId, raidId),
        eq(schema.raidRoster.benched, false)
      )
    );

  return [...new Set(rostered.map((row) => row.userId))];
}
