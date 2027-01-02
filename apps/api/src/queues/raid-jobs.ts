import { eq } from "drizzle-orm";
import { endRaid, settleRaid, SETTLE_HOURS, shortageFor } from "../api/lead";
import { offerCheck } from "../api/loot";
import {
  announceReservesFinal,
  announceToOthers,
  raidById,
} from "../api/raids";
import { finishDrop } from "../api/standing";
import { db } from "../clients/postgres/connection";
import * as schema from "../clients/postgres/schema";
import { uuidOf } from "../lib/ids/ids";
import { autoEndMs } from "../lib/raid-span/raid-span";
import { nowMs } from "../lib/time/now";
import { enqueue } from "./runner";
import { runWeeklyCheckFor } from "./weekly";

const HOUR_MS = 3_600_000;
const SETTLE_SLACK_MS = 60_000;

// The raid a job names, if it still exists.
async function scheduledRaidOf(raidId: unknown) {
  const [raid] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, uuidOf(raidId)));

  return raid ?? null;
}

/*
 * After a raid: it is ended and every rostered player is asked whether they came. A leader who ends the raid does
 * this first; a raid nobody ended is ended here once the grace after its planned end has passed. A job that runs
 * earlier than that (one booked for the planned end, or for a time the raid has moved from) ends nothing and books
 * itself again for the right moment, so a raid still being played is never ended under its players.
 */
export async function askAttendance(
  payload: Record<string, unknown>
): Promise<void> {
  const raid = await scheduledRaidOf(payload.raidId);

  if (raid?.status !== "confirmed") {
    return;
  }

  const endsAt = autoEndMs(raid);

  if (endsAt > nowMs()) {
    await enqueue("attendance-ask", { raidId: raid.id }, new Date(endsAt));

    return;
  }

  await endRaid(raid);
}

// The line-up settles 24 hours before the start. The job checks the raid's real time: a moved raid books a new one.
export async function settleLineup(
  payload: Record<string, unknown>
): Promise<void> {
  const raid = await scheduledRaidOf(payload.raidId);

  if (
    raid === null ||
    raid.startsAt.getTime() - SETTLE_HOURS * HOUR_MS > nowMs() + SETTLE_SLACK_MS
  ) {
    return;
  }

  await settleRaid(raid);
}

/*
 * A later night of a raid asks the players of the night before first. When their time is up and places are still
 * open, everyone else is asked. A raid that was moved since then has asked everyone already.
 */
export async function askOthers(
  payload: Record<string, unknown>
): Promise<void> {
  const raid = await scheduledRaidOf(payload.raidId);

  if (
    raid?.status !== "confirmed" ||
    raid.firstAskUntil === null ||
    raid.startsAt.getTime() <= nowMs()
  ) {
    return;
  }

  const shortage = await shortageFor(raid);

  if (shortage.level !== "none") {
    await announceToOthers(raid);
  }
}

// Reserves lock at the start of a raid; rostered players get their final picks.
export async function sendFinalReserves(
  payload: Record<string, unknown>
): Promise<void> {
  const raid = await raidById(uuidOf(payload.raidId));

  await announceReservesFinal(raid);
}

// The Monday check for one player: queue it, then book next week's.
export async function sendWeeklyCheck(
  payload: Record<string, unknown>
): Promise<void> {
  await runWeeklyCheckFor(uuidOf(payload.userId));
}

export async function finishCharacterDrop(
  payload: Record<string, unknown>
): Promise<void> {
  await finishDrop(uuidOf(payload.raidId), uuidOf(payload.characterId));
}

/*
 * A raid is never cancelled for being short, so a "short-deadline" job does nothing. Nothing books this kind; the
 * handler exists so that a job of it already in the queue finishes instead of failing, without touching its raid.
 */
export function retireShortDeadline(): Promise<void> {
  return Promise.resolve();
}

export async function checkOffer(
  payload: Record<string, unknown>
): Promise<void> {
  await offerCheck(uuidOf(payload.offerId));
}
