import { and, eq, gt } from "drizzle-orm";

import { candidateTable, freeByQuarter } from "./lead-roster.service";
import { ASSUMED_HOURS, LOOKBACK_HOURS } from "./lead.constants";
import {
  type CandidateRaid,
  type IBookedRaid,
  type IStartTimesQuery,
} from "./lead.types";
import { confirmRaid } from "./lead.service";
import { characterRows, mustStartBefore, raidById } from "../raids";
import { db } from "../../clients/postgres/connection";
import { raidTitle } from "../../clients/postgres/raid-title";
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

  const except = optionalNumber(query.except);
  const booked = await confirmedRaidsSince(
    actor.communityId,
    nowMs() - LOOKBACK_HOURS * HOUR_MS
  );
  // the raid being moved, if it is one: a later night of a raid keeps its limits wherever it goes
  const moving = booked.find((raid) => raid.startsAt.getTime() === except);

  return startsTable(
    actor,
    {
      communityId: actor.communityId,
      raidKey: def.key,
      lengthHours: lengthInHours(query.hours),
      bossesDown: moving?.bossesDown,
      before: moving
        ? await mustStartBefore({
            communityId: actor.communityId,
            continuesRaidId: moving.continuesRaidId,
          })
        : null,
    },
    { size: def.size, booked, except }
  );
}

/** The evenings a raid can have: how many of its players are free on each, and the raid that is there already. */
async function startsTable(
  actor: Member,
  raid: CandidateRaid,
  around: {
    size: number;
    booked: readonly IBookedRaid[];
    except: number | null;
  }
) {
  const table = await candidateTable(raid, actor.timeZone);
  const quarters = await freeByQuarter(raid, actor.timeZone);
  const counted = raid.only ?? (await characterRows(raid.communityId));
  const takenBy = takenByFor(
    around.booked,
    around.except,
    raid.lengthHours * HOUR_MS
  );

  return {
    timeZone: table.timeZone,
    pool: counted.length,
    size: around.size,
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

/** The evenings for the next night of a raid, by how many of the players in `raid.only` are free on each. */
export async function nextNightTimes(
  actor: Member,
  raid: CandidateRaid,
  size: number
) {
  return startsTable(actor, raid, {
    size,
    booked: await confirmedRaidsSince(
      actor.communityId,
      nowMs() - LOOKBACK_HOURS * HOUR_MS
    ),
    except: null,
  });
}

// Confirmed raids of a community that start after the given time: the evenings already taken.
async function confirmedRaidsSince(communityId: string, since: number) {
  return db()
    .select({
      startsAt: schema.scheduledRaids.startsAt,
      lengthHours: schema.scheduledRaids.lengthHours,
      name: raidTitle,
      status: schema.scheduledRaids.status,
      continuesRaidId: schema.scheduledRaids.continuesRaidId,
      bossesDown: schema.scheduledRaids.bossesDown,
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

  return candidateTable(
    { ...raid, before: await mustStartBefore(raid) },
    actor.timeZone
  );
}

export async function confirmLeadRaid(
  actor: Member,
  raidId: string,
  startsAt: number | undefined
) {
  const raid = await raidById(raidId, actor);

  return confirmRaid(raid, startsAt === undefined ? null : new Date(startsAt));
}
