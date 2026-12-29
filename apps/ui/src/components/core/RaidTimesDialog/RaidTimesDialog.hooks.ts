import { TITLE_ID } from "@/components/core/RaidTimesDialog/RaidTimesDialog.constants";

/** The drawer is named by its heading, so screen readers announce it by the title. */
export function useRaidTimesTitleId(): string {
  return TITLE_ID;
}
