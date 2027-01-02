import { and, eq, gt, ne } from "drizzle-orm";
import { characterRows } from "./raids-availability.service";
import { type ICharacterRow, type RaidRow } from "./raids-detail.types";
import { type INight, type INightsView } from "./raids-nights.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { nextResetAfter } from "../../lib/raid-nights/raid-nights";
import { nowMs } from "../../lib/time/now";

/*
 * A raid too long for one evening is played over several: each night is a raid of its own that names the night it
 * continues. What is asked here is which night a raid is, which bosses were killed on it, and who came.
 */

/** The characters who played a night: its line-up and whoever is marked as having come, without those who did not. */
export async function playedIn(raidId: string): Promise<Set<string>> {
  const lineUp = await db()
    .select({ characterId: schema.raidRoster.characterId })
    .from(schema.raidRoster)
    .where(
      and(
        eq(schema.raidRoster.raidId, raidId),
        eq(schema.raidRoster.benched, false)
      )
    );
  const marks = await db()
    .select({
      characterId: schema.attendanceRecords.characterId,
      result: schema.attendanceRecords.result,
    })
    .from(schema.attendanceRecords)
    .where(eq(schema.attendanceRecords.raidId, raidId));
  const played = new Set(lineUp.map((entry) => entry.characterId));

  for (const mark of marks) {
    if (mark.result === "attended" || mark.result === "late") {
      played.add(mark.characterId);
    } else {
      played.delete(mark.characterId);
    }
  }

  return played;
}

/** The characters who played the night before this one; empty for a raid that continues no other. */
export async function cameBefore(
  raid: Pick<RaidRow, "continuesRaidId">
): Promise<Set<string>> {
  return raid.continuesRaidId === null
    ? new Set<string>()
    : playedIn(raid.continuesRaidId);
}

/** The positions of the bosses known to be dead after a night: killed earlier, or killed that night by the records. */
export async function killedBy(
  raid: Pick<RaidRow, "id" | "bossesDown">,
  bosses: readonly { id: number; position: number }[]
): Promise<number[]> {
  const recorded = await db()
    .selectDistinct({ bossId: schema.bossResults.bossId })
    .from(schema.bossResults)
    .where(
      and(
        eq(schema.bossResults.raidId, raid.id),
        gt(schema.bossResults.kills, 0)
      )
    );
  const logged = await db()
    .selectDistinct({ bossId: schema.logResults.bossId })
    .from(schema.logResults)
    .where(
      and(
        eq(schema.logResults.raidId, raid.id),
        eq(schema.logResults.kill, true)
      )
    );
  const killed = new Set([...recorded, ...logged].map((row) => row.bossId));

  return bosses
    .filter(
      (boss) => killed.has(boss.id) || raid.bossesDown.includes(boss.position)
    )
    .map((boss) => boss.position);
}

/** When the bosses a raid killed come back: the first weekly reset after it starts, in its leader's region. */
export function bossesBackAt(
  raid: Pick<RaidRow, "leaderUserId" | "startsAt">,
  chars: readonly ICharacterRow[]
): Date {
  const leader = chars.find((char) => char.userId === raid.leaderUserId);
  const region = (leader ?? chars.at(0))?.region ?? "";

  return new Date(nextResetAfter(region, raid.startsAt.getTime()));
}

async function nightById(raidId: string): Promise<INight | null> {
  const [row] = await db()
    .select({
      id: schema.scheduledRaids.id,
      startsAt: schema.scheduledRaids.startsAt,
      leaderUserId: schema.scheduledRaids.leaderUserId,
      continuesRaidId: schema.scheduledRaids.continuesRaidId,
    })
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, raidId));

  return row ?? null;
}

/** The raid's earlier nights, the last one first. */
export async function earlierNights(
  raid: Pick<RaidRow, "continuesRaidId">
): Promise<INight[]> {
  const nights: INight[] = [];
  let earlierId = raid.continuesRaidId;

  while (earlierId !== null) {
    const night = await nightById(earlierId);

    if (night === null) {
      break;
    }

    nights.push(night);
    earlierId = night.continuesRaidId;
  }

  return nights;
}

/** The night that continues this one, unless it was cancelled. */
export async function laterNight(raidId: string): Promise<INight | null> {
  const [row] = await db()
    .select({
      id: schema.scheduledRaids.id,
      startsAt: schema.scheduledRaids.startsAt,
      leaderUserId: schema.scheduledRaids.leaderUserId,
      continuesRaidId: schema.scheduledRaids.continuesRaidId,
    })
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.continuesRaidId, raidId),
        ne(schema.scheduledRaids.status, "cancelled")
      )
    );

  return row ?? null;
}

/**
 * The moment a raid that continues another must start before: the reset that brings its dead bosses back. Null for
 * a raid of its own, which can start any time.
 */
export async function mustStartBefore(
  raid: Pick<RaidRow, "communityId" | "continuesRaidId">
): Promise<Date | null> {
  if (raid.continuesRaidId === null) {
    return null;
  }

  const earlier = await nightById(raid.continuesRaidId);

  return earlier === null
    ? null
    : bossesBackAt(earlier, await characterRows(raid.communityId));
}

// Started and not called off: a night that has happened, or is happening.
function isPlayed(raid: RaidRow, now: number): boolean {
  return (
    raid.status === "done" ||
    (raid.status === "confirmed" && raid.startsAt.getTime() <= now)
  );
}

// A boss is still up, and the weekly reset has not brought the dead ones back.
async function hasBossesLeft(
  raid: RaidRow,
  bosses: readonly { id: number; position: number }[],
  now: number
): Promise<boolean> {
  const resetsAt = bossesBackAt(raid, await characterRows(raid.communityId));
  const killed = await killedBy(raid, bosses);

  return now < resetsAt.getTime() && killed.length < bosses.length;
}

/**
 * Which night of its raid this is, and the nights around it. It can be continued when it has been played, a boss
 * is still up, no other night continues it, and the weekly reset has not brought its bosses back.
 */
export async function nightsOf(
  raid: RaidRow,
  bosses: readonly { id: number; position: number }[],
  now: number = nowMs()
): Promise<INightsView> {
  const earlier = await earlierNights(raid);
  const later = await laterNight(raid.id);
  const canContinue =
    isPlayed(raid, now) &&
    later === null &&
    (await hasBossesLeft(raid, bosses, now));

  return {
    number: earlier.length + 1,
    earlier: linkOf(earlier.at(0) ?? null),
    later: linkOf(later),
    canContinue,
  };
}

function linkOf(night: INight | null): INightsView["earlier"] {
  return night === null
    ? null
    : { id: night.id, startsAt: night.startsAt.toISOString() };
}
