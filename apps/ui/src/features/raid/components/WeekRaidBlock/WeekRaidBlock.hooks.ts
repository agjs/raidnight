import type { CSSProperties } from "react";

import type { IWeekRaidView } from "@/features/raid/components/WeekGrid/WeekGrid.types";

/** The raid's block, placed at its hours inside the column. */
export function useRaidBlockStyle(raid: IWeekRaidView): CSSProperties {
  return { top: raid.top, height: raid.height };
}
