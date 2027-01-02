import { and, asc, eq, gte, inArray, notInArray } from "drizzle-orm";
import { datesLeftThisWeek } from "../../api/availability";
import { db } from "../../clients/postgres/connection";
import { raidTitle } from "../../clients/postgres/raid-title";
import * as schema from "../../clients/postgres/schema";
import { localParts } from "../../lib/time/time";
import { dayLabel } from "../core/time";
import { type IPlayer } from "../data/data.types";
import { MAX_RAIDS } from "./free-text.constants";
import { type IReadingContext } from "./reading.types";

const twoDigits = (value: number) => String(value).padStart(2, "0");

// What the model is told about: this week's dates, and the upcoming planned raids (names and times only).
export async function readingContext(
  player: IPlayer,
  nowMs: number
): Promise<IReadingContext> {
  const timeZone = player.timeZone;
  const raidRows = await upcomingRaidRows(player, nowMs);
  const localNow = localParts(timeZone, nowMs);

  return {
    timeZone,
    nowMs,
    weekDates: datesLeftThisWeek(timeZone, nowMs),
    raids: raidRows.map((row) => ({
      id: row.id,
      name: row.name,
      when: clockLabel(timeZone, row.startsAt.getTime()),
    })),
    today: `${dayLabel(timeZone, nowMs)}, ${twoDigits(localNow.hour)}:${twoDigits(localNow.minute)}`,
  };
}

// Raids of the player's own communities only: nothing about another community reaches the model or the player.
async function upcomingRaidRows(player: IPlayer, nowMs: number) {
  const communityIds = player.memberships.map(
    (membership) => membership.communityId
  );

  if (communityIds.length === 0) {
    return [];
  }

  return db()
    .select({
      id: schema.scheduledRaids.id,
      startsAt: schema.scheduledRaids.startsAt,
      name: raidTitle,
    })
    .from(schema.scheduledRaids)
    .innerJoin(
      schema.raids,
      eq(schema.raids.key, schema.scheduledRaids.raidKey)
    )
    .where(
      and(
        inArray(schema.scheduledRaids.communityId, communityIds),
        gte(schema.scheduledRaids.startsAt, new Date(nowMs)),
        notInArray(schema.scheduledRaids.status, ["done", "cancelled"])
      )
    )
    .orderBy(asc(schema.scheduledRaids.startsAt))
    .limit(MAX_RAIDS);
}

// "Thu 24 Dec 20:30" in the player's zone, for the raid lines.
function clockLabel(timeZone: string, ms: number): string {
  const local = localParts(timeZone, ms);

  return `${dayLabel(timeZone, ms)} ${twoDigits(local.hour)}:${twoDigits(local.minute)}`;
}
