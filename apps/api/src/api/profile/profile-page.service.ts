import { and, asc, desc, eq, gte, inArray } from "drizzle-orm";
import { type ScheduledRaidRow } from "./profile.types";
import { characterView } from "./profile.utils";
import {
  characterRows,
  factsFor,
  signupsFor,
  type IFacts,
  type ICharacterRow,
} from "../raids";
import { decisionsAbout, whyDecision } from "../standing";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { earliestCurrentStart, isCurrent } from "../../lib/raid-span/raid-span";
import { standingOf } from "../../lib/standing/standing";
import { type Answer } from "../../lib/standing/standing.types";
import { nowMs } from "../../lib/time/now";
import { QUARTER_MINUTES } from "../../lib/time/time.constants";
import { type Member } from "../../middleware/viewer.types";

async function raidNameOf(raidKey: string): Promise<string | undefined> {
  const [raid] = await db()
    .select({ name: schema.raids.name })
    .from(schema.raids)
    .where(eq(schema.raids.key, raidKey));

  return raid?.name;
}

async function reserveCountFor(
  raidId: string,
  characterId: string
): Promise<number> {
  const reserves = await db()
    .select({ times: schema.softReserves.times })
    .from(schema.softReserves)
    .where(
      and(
        eq(schema.softReserves.raidId, raidId),
        eq(schema.softReserves.characterId, characterId)
      )
    );

  return reserves.reduce((sum, reserve) => sum + reserve.times, 0);
}

/** One raid still to come, with the caller's answer to it and their soft reserves. */
async function nextRaidOf(raid: ScheduledRaidRow, me: ICharacterRow) {
  const [signup] = await signupsFor(raid, [me]);
  const answer: Answer = signup?.answer ?? null;

  return {
    raidId: raid.id,
    name: (await raidNameOf(raid.raidKey)) ?? raid.raidKey,
    startsAt: raid.startsAt.toISOString(),
    lengthHours: raid.lengthHours,
    status: raid.status,
    standing: standingOf(answer, signup?.free ?? false),
    reserves: await reserveCountFor(raid.id, me.id),
    reserveLimit: raid.reserveLimit,
  };
}

async function upcomingRaidsOf(
  communityId: string,
  now: number
): Promise<ScheduledRaidRow[]> {
  const rows = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.communityId, communityId),
        gte(schema.scheduledRaids.startsAt, earliestCurrentStart(now)),
        inArray(schema.scheduledRaids.status, ["proposed", "confirmed"])
      )
    )
    .orderBy(asc(schema.scheduledRaids.startsAt));

  // a raid in progress stays one of the next ones until it is ended
  return rows.filter((raid) => isCurrent(raid, now));
}

/** The caller's upcoming raids in the community they act in, in start order. */
async function nextRaidsOf(viewer: Member, me: ICharacterRow, now: number) {
  const upcoming = await upcomingRaidsOf(viewer.communityId, now);

  return Promise.all(upcoming.map((raid) => nextRaidOf(raid, me)));
}

/** Every finished raid the player was rostered or benched for, newest first, with what happened. */
async function pastRaidsOf(me: ICharacterRow) {
  const rostered = await db()
    .select({
      raidId: schema.raidRoster.raidId,
      benched: schema.raidRoster.benched,
      startsAt: schema.scheduledRaids.startsAt,
      key: schema.scheduledRaids.raidKey,
    })
    .from(schema.raidRoster)
    .innerJoin(
      schema.scheduledRaids,
      eq(schema.scheduledRaids.id, schema.raidRoster.raidId)
    )
    .where(
      and(
        eq(schema.raidRoster.characterId, me.id),
        eq(schema.scheduledRaids.status, "done")
      )
    )
    .orderBy(desc(schema.scheduledRaids.startsAt));
  const attendance = await db()
    .select()
    .from(schema.attendanceRecords)
    .where(eq(schema.attendanceRecords.characterId, me.id));
  const planned = await db()
    .select({
      raidId: schema.planEntries.raidId,
      role: schema.planEntries.role,
    })
    .from(schema.planEntries)
    .where(eq(schema.planEntries.characterId, me.id));
  const raidNames = await db()
    .select({ key: schema.raids.key, name: schema.raids.name })
    .from(schema.raids);
  const names = new Map(raidNames.map((raid) => [raid.key, raid.name]));

  return rostered.map((row) => {
    const record = attendance.find((item) => item.raidId === row.raidId);
    const plannedRows = planned.filter((entry) => entry.raidId === row.raidId);

    return {
      raidId: row.raidId,
      name: names.get(row.key) ?? row.key,
      startsAt: row.startsAt.toISOString(),
      raidKey: row.key,
      result: row.benched ? "benched" : (record?.result ?? "no record"),
      sitOuts: plannedRows.filter((entry) => entry.role === "out").length,
      bosses: plannedRows.length,
    };
  });
}

/** How long a week the player is usually free, in minutes. */
async function usualMinutesOf(userId: string): Promise<number> {
  const usual = await db()
    .select({ quarter: schema.usualQuarters.quarter })
    .from(schema.usualQuarters)
    .where(eq(schema.usualQuarters.userId, userId));

  return usual.length * QUARTER_MINUTES;
}

/** The caller's character in the community they act in, or null when they have none there. */
async function ownCharacterIn(
  communityId: string,
  userId: string
): Promise<ICharacterRow | null> {
  const characters = await characterRows(communityId);

  return characters.find((character) => character.userId === userId) ?? null;
}

/** The "my page" view of the caller in the community they act in. */
export async function myPage(viewer: Member) {
  const me = await ownCharacterIn(viewer.communityId, viewer.id);

  if (!me) {
    return {
      user: viewer,
      character: null,
      next: [],
      facts: null,
      past: [],
      decisions: [],
      usualMinutes: 0,
    };
  }

  const now = nowMs();
  const factsByCharacter = await factsFor(viewer.communityId, [me], now);
  const facts: IFacts | undefined = factsByCharacter.get(me.id);

  return {
    user: viewer,
    character: characterView(me),
    next: await nextRaidsOf(viewer, me, now),
    facts,
    past: await pastRaidsOf(me),
    decisions: await decisionsAbout(me.id),
    usualMinutes: await usualMinutesOf(viewer.id),
  };
}

/** Why one decision about the caller was made. Throws when there is no such decision about them. */
export async function decisionWhy(viewer: Member, decisionId: string) {
  const me = await ownCharacterIn(viewer.communityId, viewer.id);

  if (!me) {
    throw ApiErrors.conflict("make a character first");
  }

  const why = await whyDecision(decisionId, me.id);

  if (!why) {
    throw ApiErrors.notFound("no such decision about you");
  }

  return why;
}
