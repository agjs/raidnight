import { eq } from "drizzle-orm";
import { utcSlotToLocal } from "../../api/profile/profile.routes";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireAt } from "../../lib/collections/require";
import { type IUsualRange } from "../messages/weekly.types";
import { groupBy } from "../../lib/collections/group-by";

const WEEKDAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface IHourRun {
  from: number;
  until: number;
}

// This week's usual times in the player's zone, grouped into runs of hours per local weekday.
export async function usualRanges(
  userId: string,
  timeZone: string,
  nowMs: number
): Promise<IUsualRange[]> {
  const slots = await db()
    .select()
    .from(schema.usualSlots)
    .where(eq(schema.usualSlots.userId, userId));
  const locals = slots.map((slot) =>
    utcSlotToLocal(timeZone, slot.weekday, slot.hour, nowMs)
  );
  const byWeekday = groupBy(locals, (local) => local.weekday);

  return [...byWeekday.entries()]
    .sort(([first], [second]) => first - second)
    .flatMap(([weekday, weekdayLocals]) =>
      hourRuns(
        weekdayLocals
          .map((local) => local.hour)
          .sort((first, second) => first - second)
      ).map((run) => ({
        day: requireAt(WEEKDAY_NAMES, weekday, "a weekday name"),
        from: run.from,
        until: run.until,
      }))
    );
}

/*
 * Runs of consecutive hours, in order: 9, 10, 11, 14 gives 9-12 and 14-15. A repeated hour starts a new run,
 *
 */
function hourRuns(sortedHours: number[]): IHourRun[] {
  return sortedHours.reduce<IHourRun[]>((runs, hour) => {
    const last = runs.at(-1);

    return last?.until === hour
      ? [...runs.slice(0, -1), { from: last.from, until: hour + 1 }]
      : [...runs, { from: hour, until: hour + 1 }];
  }, []);
}
