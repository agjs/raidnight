import { eq } from "drizzle-orm";
import { utcSlotToLocal } from "../../api/profile/profile.routes";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireAt } from "../../lib/collections/require";
import { type IUsualRange } from "../messages/weekly.types";
import { groupBy } from "../../lib/collections/group-by";
import { QUARTER_MINUTES } from "../../lib/time/time.constants";

const WEEKDAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface IRun {
  from: number;
  until: number;
}

// This week's usual times in the player's zone, grouped into runs of quarters of an hour per local weekday.
export async function usualRanges(
  userId: string,
  timeZone: string,
  nowMs: number
): Promise<IUsualRange[]> {
  const slots = await db()
    .select()
    .from(schema.usualQuarters)
    .where(eq(schema.usualQuarters.userId, userId));
  const locals = slots.map((slot) =>
    utcSlotToLocal(timeZone, slot.weekday, slot.quarter, nowMs)
  );
  const byWeekday = groupBy(locals, (local) => local.weekday);

  return [...byWeekday.entries()]
    .sort(([first], [second]) => first - second)
    .flatMap(([weekday, weekdayLocals]) =>
      quarterRuns(
        weekdayLocals
          .map((local) => local.minute)
          .sort((first, second) => first - second)
      ).map((run) => ({
        day: requireAt(WEEKDAY_NAMES, weekday, "a weekday name"),
        from: run.from,
        until: run.until,
      }))
    );
}

/*
 * Runs of quarters that follow each other, as minutes of the day, in order: 1200, 1215, 1230 and 1320 give
 * 20:00 to 20:45 and 22:00 to 22:15. A repeated quarter starts a new run.
 */
export function quarterRuns(sortedMinutes: number[]): IRun[] {
  return sortedMinutes.reduce<IRun[]>((runs, minute) => {
    const last = runs.at(-1);

    return last?.until === minute
      ? [
          ...runs.slice(0, -1),
          { from: last.from, until: minute + QUARTER_MINUTES },
        ]
      : [...runs, { from: minute, until: minute + QUARTER_MINUTES }];
  }, []);
}
