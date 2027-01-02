import { and, asc, eq } from "drizzle-orm";

import { recordVersion, settledAtOf } from "./lead-settle.service";
import { runRoster } from "./lead-roster-run.service";
import {
  START_DAYS,
  START_HOURS,
  START_MINUTES,
  TZ_FALLBACK,
} from "./lead.constants";
import { isRole } from "./lead.utils";
import { type CandidateRaid, type IBossNeeds } from "./lead.types";
import {
  availability,
  characterRows,
  factsFor,
  planRows,
  raidDetail,
  raidNeeds,
  type ICharacterRow,
  type PlanRow,
  type RaidRow,
} from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireValue } from "../../lib/collections/require";
import { getErrorMessage } from "../../lib/errors";
import { logger } from "../../config/logger";
import { groupOf } from "../../lib/roles/roles";
import { type Group, type Role } from "../../lib/roles/roles.types";
import { isFreeFor } from "../../lib/standing/standing";
import {
  candidateStarts,
  rankStartTimes,
} from "../../lib/start-times/start-times";
import {
  type ICandidate,
  type IPerson,
} from "../../lib/start-times/start-times.types";
import { HOUR_MS } from "../../lib/time/time.constants";
import { nowMs } from "../../lib/time/now";

/** What a start-time table needs to know about a raid: where it is and how long it runs. */
// Boss rows in the order the raid runs them; the planner and the line-up both read bosses this way.
async function bossesOf(raid: CandidateRaid) {
  const bosses = await db()
    .select()
    .from(schema.bosses)
    .where(eq(schema.bosses.raidKey, raid.raidKey))
    .orderBy(asc(schema.bosses.position));

  return bosses.filter(
    (boss) => !(raid.bossesDown ?? []).includes(boss.position)
  );
}

// The starts of the coming week that the raid can have.
function startsFor(
  raid: CandidateRaid,
  timeZone: string,
  now: number,
  minutes?: number[]
): number[] {
  const before = raid.before?.getTime() ?? Infinity;

  return candidateStarts(
    timeZone,
    now,
    START_DAYS,
    START_HOURS,
    minutes
  ).filter((start) => start < before);
}

// The players to count: the whole community, or the ones the question is about.
async function playersFor(raid: CandidateRaid): Promise<ICharacterRow[]> {
  return characterRows(
    raid.communityId,
    raid.only === undefined ? undefined : [...raid.only]
  );
}

/*
 * Who is free for a raid of this length at each start, from usual times and this week's changes: a player counts
 * only when every quarter of an hour from the start to the end is free.
 */
async function freeAtStarts(
  raid: CandidateRaid,
  chars: ICharacterRow[],
  starts: number[],
  now: number
): Promise<ICandidate[]> {
  const userIds = [...new Set(chars.map((char) => char.userId))];
  const facts = await factsFor(raid.communityId, chars, now);
  const availabilityByUser = await availability(
    userIds,
    now,
    now + (START_DAYS + 1) * 24 * HOUR_MS
  );

  return starts.map((start) => {
    const span = { start, end: start + raid.lengthHours * HOUR_MS };
    const free: IPerson[] = chars.flatMap((char) => {
      const userAvailability = requireValue(
        availabilityByUser.get(char.userId),
        "availability"
      );

      if (
        !isFreeFor(span, userAvailability.usual, userAvailability.overrides)
      ) {
        return [];
      }

      return [
        {
          id: char.id,
          main: char.mainRole,
          second: char.switchOk ? char.secondRole : null,
          canSwitch: char.switchOk,
          core: facts.get(char.id)?.core ?? false,
        },
      ];
    });

    return { start, free };
  });
}

/*
 * How many players are free for the raid at every quarter-hour start of the coming week, in order of time:
 * what the time picker says under a time a leader picks, whether or not it is on the hour.
 */
export async function freeByQuarter(
  raid: CandidateRaid,
  leaderTz: string | null
): Promise<{ start: number; free: number }[]> {
  const now = nowMs();
  const chars = await playersFor(raid);
  const starts = startsFor(raid, leaderTz ?? TZ_FALLBACK, now, START_MINUTES);
  const candidates = await freeAtStarts(raid, chars, starts, now);

  return candidates
    .map((candidate) => ({
      start: candidate.start,
      free: candidate.free.length,
    }))
    .sort((first, second) => first.start - second.start);
}

/*
 * The best start times for a proposed raid, ranked by fixed rules. Uses usual times only: no answers yet.
 * Suggestions are whole hours; the count for any other quarter is freeByQuarter's.
 */
export async function candidateTable(
  raid: CandidateRaid,
  leaderTz: string | null
) {
  const bosses = await bossesOf(raid);
  const needs = raidNeeds(bosses);
  const timeZone = leaderTz ?? TZ_FALLBACK;
  const now = nowMs();
  const chars = await playersFor(raid);
  const starts = startsFor(raid, timeZone, now);
  const candidates = await freeAtStarts(raid, chars, starts, now);
  const ranked = rankStartTimes(candidates, needs);

  return {
    timeZone,
    needs,
    rows: ranked.map((row, index) => ({
      ...row,
      startsAt: new Date(row.start).toISOString(),
      best: index < 3 && row.filled,
      rank: index + 1,
    })),
    bestCount: Math.min(3, ranked.length),
  };
}

/**
 * Keeps a raid's line-up in step with who is counted in, without telling anyone: called whenever an answer or the
 * time changes, so the line-up, the bench and the reminders always have a roster to read. Never throws.
 */
export async function refreshRoster(raid: RaidRow): Promise<void> {
  if (raid.status !== "proposed" && raid.status !== "confirmed") {
    return;
  }

  // a settled line-up is kept: it changes through offers, late yeses and leaders' edits, never by planning again
  if ((await settledAtOf(raid.id)) !== null) {
    return;
  }

  try {
    await runRoster(raid, { announce: false });
  } catch (error: unknown) {
    logger.error("Roster refresh failed", {
      event: "lead.roster_refresh_failed",
      raidId: raid.id,
      error: getErrorMessage(error),
    });
  }
}

/**
 * Brings a line-up in step when the raid is read: a raid that has none yet, or one that still holds players who
 * never pressed yes (from when usual hours signed people up). After that it follows every answer and change of time.
 */
export async function catchUpRoster(raid: RaidRow): Promise<void> {
  if (
    (raid.status !== "proposed" && raid.status !== "confirmed") ||
    raid.startsAt.getTime() <= nowMs()
  ) {
    return;
  }

  const roster = await db()
    .select({ id: schema.raidRoster.characterId })
    .from(schema.raidRoster)
    .where(eq(schema.raidRoster.raidId, raid.id));

  if (roster.length > 0) {
    const answers = await db()
      .select({ id: schema.raidAnswers.characterId })
      .from(schema.raidAnswers)
      .where(
        and(
          eq(schema.raidAnswers.raidId, raid.id),
          eq(schema.raidAnswers.answer, "in")
        )
      );
    const yes = new Set(answers.map((answer) => answer.id));

    if (roster.every((entry) => yes.has(entry.id))) {
      return;
    }
  }

  await refreshRoster(raid);
}

// How many players of a group a boss needs in its line-up.
function needFor(boss: IBossNeeds, group: Group): number {
  if (group === "tank") {
    return boss.needTanks;
  }

  return group === "healer" ? boss.needHealers : boss.needDamage;
}

// A boss has room for one more player of this group when its seats for the group and for the raid are not full.
function hasOpenPlace(
  seated: PlanRow[],
  group: Group,
  boss: IBossNeeds,
  raidSize: number
): boolean {
  const seatedInGroup = seated.filter(
    (row) => isRole(row.role) && groupOf(row.role) === group
  );

  return (
    seatedInGroup.length < needFor(boss, group) && seated.length < raidSize
  );
}

/**
 * A player joins a settled line-up without moving anyone: they play each boss that still has an open place for
 * their role, and wait on standby for the rest. With no open place anywhere they are on standby for the raid.
 */
export async function placeLate(
  raid: RaidRow,
  character: Pick<ICharacterRow, "id" | "mainRole" | "firstName">,
  opts: { role?: Role; reason: string; byUserId?: string | null }
): Promise<{ plays: number; standby: boolean }> {
  const { def, bosses } = await raidDetail(raid);
  const role = opts.role ?? character.mainRole;
  const group = groupOf(role);
  const plannedRows = await planRows(raid.id);
  const rows = plannedRows.filter((row) => row.characterId !== character.id);
  const openPerBoss = bosses.map((boss) =>
    hasOpenPlace(
      rows.filter((row) => row.bossId === boss.id && row.role !== "out"),
      group,
      boss,
      def.size
    )
  );
  const plays = openPerBoss.filter((open) => open).length;
  const standby = plays === 0;
  const seats: (typeof schema.planEntries.$inferInsert)[] = bosses.map(
    (boss, index) => ({
      raidId: raid.id,
      bossId: boss.id,
      characterId: character.id,
      role: openPerBoss.at(index) === true ? role : "out",
      partyNumber: null,
      protected: false,
    })
  );

  await db().transaction(async (tx) => {
    await tx
      .delete(schema.planEntries)
      .where(
        and(
          eq(schema.planEntries.raidId, raid.id),
          eq(schema.planEntries.characterId, character.id)
        )
      );
    await tx.insert(schema.planEntries).values(seats);
    await tx
      .insert(schema.raidRoster)
      .values({ raidId: raid.id, characterId: character.id, benched: standby })
      .onConflictDoUpdate({
        target: [schema.raidRoster.raidId, schema.raidRoster.characterId],
        set: { benched: standby },
      });
  });
  await recordVersion(raid.id, opts.reason, opts.byUserId ?? null);

  return { plays, standby };
}
