import { MARK_FROM_SERVER } from "@/lib/attendance/Attendance.tables";
import type { AttendanceMark } from "@/lib/attendance/Attendance.types";
import { oneOf } from "@/lib/format/Text.utils";
import type { AwardHow } from "@/lib/raid/Raid.types";

import { AWARD_HOWS } from "@/features/raid/Raid.constants";
import type {
  IAddonReportBody,
  IAddonReportView,
  IAwardsBody,
  ILootAward
} from "@/features/raid/Raid.types";

/** The attendance mark of a server result word. Throws on an unknown word. */
function markOf(result: string): AttendanceMark {
  const mark = MARK_FROM_SERVER[result];

  if (mark === undefined) {
    throw new Error(`unknown attendance result ${result}`);
  }

  return mark;
}

export function toAddonReportView(view: IAddonReportBody): IAddonReportView {
  return {
    ...view,
    attendance: view.attendance.map((a) => ({
      ...a,
      result: markOf(a.result),
      was: a.was === null ? null : (MARK_FROM_SERVER[a.was] ?? null)
    })),
    loot: view.loot.map((l) => ({ ...l, how: awardHowOf(l.how) }))
  };
}

export function toAwards(rows: IAwardsBody): ILootAward[] {
  return rows.map((r) => ({ ...r, how: awardHowOf(r.how) }));
}

export const awardHowOf = (value: string): AwardHow =>
  oneOf(AWARD_HOWS, value, "award");
