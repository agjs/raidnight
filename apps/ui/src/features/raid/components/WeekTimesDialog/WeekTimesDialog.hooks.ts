import { TIMES_TITLE_ID } from "@/features/raid/components/WeekGrid/WeekGrid.constants";

/** The dialog is named by its heading, so screen readers announce it by the title. */
export function useWeekTimesTitleId(): string {
  return TIMES_TITLE_ID;
}
