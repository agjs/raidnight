/*
 * Changes to one week's availability, in the player's own zone. Shared by the HTTP route and the bot.
 */
import { and, eq, gte, lt } from "drizzle-orm";
import { dateParts } from "./availability.utils";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireFirst } from "../../lib/collections/require";
import { ApiErrors } from "../../lib/errors";
import { DAY_MINUTES } from "../../lib/time/time.constants";
import { zonedToInstant } from "../../lib/time/time";

/*
 * Adds an override for one local date, from one minute of that day to a later one (1350 is 22:30; past 1440
 * runs into the next morning). available true adds time, false removes it.
 */
export async function addOverride(
  userId: string,
  timeZone: string,
  date: string,
  from: number,
  until: number,
  available: boolean
): Promise<{ id: string }> {
  if (until <= from) {
    throw ApiErrors.badRequest("until must be after from");
  }

  const { year, month, day } = dateParts(date);
  const start = minuteInstant(timeZone, { year, month, day }, from);
  const end = minuteInstant(timeZone, { year, month, day }, until);
  const row = requireFirst(
    await db()
      .insert(schema.availabilityOverrides)
      .values({
        userId,
        startsAt: new Date(start),
        endsAt: new Date(end),
        available,
      })
      .returning({ id: schema.availabilityOverrides.id }),
    "row"
  );

  return { id: row.id };
}

// The instant at a minute of a local date; a minute past 1440 is that far into the next day.
function minuteInstant(
  timeZone: string,
  date: { year: number; month: number; day: number },
  minute: number
): number {
  return zonedToInstant(
    timeZone,
    date.year,
    date.month,
    date.day,
    Math.floor(minute / 60),
    minute % 60
  );
}

/*
 * The player's free time (minutes of the day) on one local date, for this week only. The day's earlier overrides are
 * replaced: the whole day is cleared, then the given window (if any) is added as available time.
 * from null means "not free that day".
 */
export async function setDayThisWeek(
  userId: string,
  timeZone: string,
  date: string,
  from: number | null,
  until: number | null
): Promise<void> {
  const { year, month, day } = dateParts(date);
  const dayStart = zonedToInstant(timeZone, year, month, day, 0);
  const dayEnd = zonedToInstant(timeZone, year, month, day, 24);

  await db()
    .delete(schema.availabilityOverrides)
    .where(
      and(
        eq(schema.availabilityOverrides.userId, userId),
        gte(schema.availabilityOverrides.startsAt, new Date(dayStart)),
        lt(schema.availabilityOverrides.startsAt, new Date(dayEnd))
      )
    );
  await addOverride(userId, timeZone, date, 0, DAY_MINUTES, false);

  if (from !== null && until !== null) {
    await addOverride(userId, timeZone, date, from, until, true);
  }
}
