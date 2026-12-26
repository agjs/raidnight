import { COPY } from "@/features/raid/components/WeekGrid/WeekGrid.constants";
import type { IWeekHeaderLabels } from "@/features/raid/components/WeekHeader/WeekHeader.types";

/** The words the two week arrows are read out with. */
export function useWeekHeaderLabels(): IWeekHeaderLabels {
  return { previous: COPY.previousWeek, next: COPY.nextWeek };
}
