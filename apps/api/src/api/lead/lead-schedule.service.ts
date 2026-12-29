import { and, eq, gt } from "drizzle-orm";

import { candidateTable, freeByQuarter } from "./lead-roster.service";
import { ASSUMED_HOURS, LOOKBACK_HOURS } from "./lead.constants";
import { type IBookedRaid, type IStartTimesQuery } from "./lead.types";
import { confirmRaid } from "./lead.service";
import { characterRows, raidById } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { nowMs } from "../../lib/time/now";
import { HOUR_MS } from "../../lib/time/time.constants";
import { type Member } from "../../middleware/viewer.types";

// A raid length sent as text: a missing or empty value means the assumed length.
function lengthInHours(raw: string | undefined): number {
  return (raw ?? "") === "" ? ASSUMED_HOURS : Number(raw);
}

// The start a request names as an id, or null when none was given.
function optionalNumber(raw: string | undefined): number | null {
  return (raw ?? "") === "" ? null : Number(raw);
}

// The best evenings for a raid that is not started yet, from players' usual times: what the start drawer offers.
export async function startTimes(actor: Member, query: IStartTimesQuery) {
  const [def] = await db()
    .select({ key: schema.raids.key, size: schema.raids.size })
    .from(schema.raids)
    .where(eq(schema.raids.key, query.raidKey));

  if (def === undefined) {
    throw ApiErrors.badRequest("unknown raid");
  }

  const hours = lengthInHours(query.hours);
  const table = await candidateTable(
    {
      communityId: actor.communityId,
      raidKey: def.key,
      lengthHours: hours,
    },
    actor.timeZone
  );
  const chars = await characterRows(actor.communityId);
  const pool = chars.length;
  const booked = await confirmedRaidsSince(
    actor.communityId,
    nowMs() - LOOKBACK_HOURS * HOUR_MS
  );
  const except = optionalNumber(query.except);
  const takenBy = takenByFor(booked, except, hours * HOUR_MS);
  const quarters = await freeByQuarter(
    { communityId: actor.communityId, raidKey: def.key, lengthHours: hours },
    actor.timeZone
  );

  return {
    timeZone: table.timeZone,
    pool,
    size: def.size,
    rows: table.rows.map((row) => ({
      start: row.start,
      free: row.free,
      filled: row.filled,
      taken: takenBy(row.start),
    })),
    // every quarter-hour start, in order of time: the count for the exact time a leader picks
    quarters: quarters.map((quarter) => ({
      ...quarter,
      taken: takenBy(quarter.start),
    })),
  };
}

// Confirmed raids of a community that start after the given time: the evenings already taken.
async function confirmedRaidsSince(communityId: string, since: number) {
  return db()
    .select({
      startsAt: schema.scheduledRaids.startsAt,
      lengthHours: schema.scheduledRaids.lengthHours,
      name: schema.raids.name,
      status: schema.scheduledRaids.status,
    })
    .from(schema.scheduledRaids)
    .innerJoin(
      schema.raids,
      eq(schema.raids.key, schema.scheduledRaids.raidKey)
    )
    .where(
      and(
        eq(schema.scheduledRaids.communityId, communityId),
        eq(schema.scheduledRaids.status, "confirmed"),
        gt(schema.scheduledRaids.startsAt, new Date(since))
      )
    );
}

// The name of the raid that already sits on an evening, if any. The raid being moved does not count against itself.
function takenByFor(
  booked: readonly IBookedRaid[],
  except: number | null,
  lengthMs: number
): (start: number) => string | null {
  return (start) =>
    booked.find(
      (raid) =>
        raid.startsAt.getTime() !== except &&
        start < raid.startsAt.getTime() + raid.lengthHours * HOUR_MS &&
        raid.startsAt.getTime() < start + lengthMs
    )?.name ?? null;
}

export async function raidTimes(actor: Member, raidId: string) {
  const raid = await raidById(raidId, actor);

  return candidateTable(raid, actor.timeZone);
}

export async function confirmLeadRaid(
  actor: Member,
  raidId: string,
  startsAt: number | undefined
) {
  const raid = await raidById(raidId, actor);

  return confirmRaid(raid, startsAt === undefined ? null : new Date(startsAt));
}
