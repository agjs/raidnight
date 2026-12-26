import { cn } from "@/lib/classnames/cn";

import type { IWeekDayColumnView } from "@/features/raid/components/WeekGrid/WeekGrid.types";

/** The column's classes: a day marked away is hatched. Today and past days look like any other column. */
export function useWeekDayColumnClass(column: IWeekDayColumnView): string {
  return cn(
    "relative border-l border-rule",
    column.away &&
      "[background-image:repeating-linear-gradient(135deg,transparent_0_6px,rgba(255,255,255,.035)_6px_7px)]"
  );
}
