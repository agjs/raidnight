import { and, asc, eq, gte, inArray } from "drizzle-orm";
import {
  type CalendarCharacter,
  type CalendarRaid,
  type ICalendarEntry,
} from "./calendar.types";
import { holdsOf } from "../holds";
import {
  characterRows,
  fillOf,
  freeFor,
  raidDetail,
  signupsFor,
} from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { earliestCurrentStart, isCurrent } from "../../lib/raid-span/raid-span";
import { standingOf } from "../../lib/standing/standing";
import { HOUR_MS } from "../../lib/time/time.constants";
import { nowMs } from "../../lib/time/now";
import { type Member } from "../../middleware/viewer.types";

/*
 * The raids still ahead or in progress, soonest first. A raid that has started stays the first of them until a
 * leader ends it, or the planner does after the grace: the planned end alone never takes it off.
 */
async function upcomingRaidsOf(communityId: string): Promise<CalendarRaid[]> {
  const now = nowMs();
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

  return rows.filter((raid) => isCurrent(raid, now));
}

/** Why the raid is where it is: confirmed by its leader, or proposed for the times most players are free. */
function reasonOf(
  raid: CalendarRaid,
  leaderName: string,
  fillSummary: string,
  freeCount: number,
  pool: number
): string {
  return raid.status === "confirmed"
    ? `Confirmed by ${leaderName} · ${fillSummary}`
    : `Proposed because ${freeCount} of ${pool} players are free for all of it, the best of ${raid.options} possible times · waiting for ${leaderName} to confirm`;
}

async function calendarEntryOf(
  raid: CalendarRaid,
  chars: CalendarCharacter[],
  mine: CalendarCharacter | undefined
): Promise<ICalendarEntry> {
  const { def, bosses, leaderName } = await raidDetail(raid);
  const end = raid.startsAt.getTime() + raid.lengthHours * HOUR_MS;
  const free = await freeFor(
    [...new Set(chars.map((character) => character.userId))],
    {
      start: raid.startsAt.getTime(),
      end,
    }
  );
  const freeCount = [...free.values()].filter((isFree) => isFree).length;
  const signups = await signupsFor(raid, chars);
  const fill = await fillOf(raid, chars, def.size);
  const holds = await holdsOf(raid.id);
  const mySignup = mine
    ? signups.find((signup) => signup.character.id === mine.id)
    : undefined;

  return {
    raidId: raid.id,
    key: raid.raidKey,
    name: def.name,
    size: def.size,
    bossCount: bosses.length,
    startsAt: raid.startsAt.toISOString(),
    lengthHours: raid.lengthHours,
    lengthKnown: raid.lengthKnown,
    status: raid.status,
    leader: leaderName,
    signed: fill.signed,
    playing: fill.playing,
    benched: fill.benched,
    fillSummary: fill.summary,
    freeCount,
    pool: chars.length,
    options: raid.options,
    reason: reasonOf(raid, leaderName, fill.summary, freeCount, chars.length),
    heldCount: holds.length,
    held: holds.map((hold) => ({ item: hold.itemName, heldFor: hold.heldFor })),
    standing: mine
      ? standingOf(mySignup?.answer ?? null, mySignup?.free ?? false)
      : null,
  };
}

/** The planned raids of the viewer's community, soonest first, as the viewer sees them. */
export async function calendarFor(
  viewer: Member,
  place: string
): Promise<ICalendarEntry[]> {
  const raids = await upcomingRaidsOf(viewer.communityId);
  const chars = await characterRows(place);
  const mine = chars.find((character) => character.userId === viewer.id);

  return Promise.all(raids.map((raid) => calendarEntryOf(raid, chars, mine)));
}
