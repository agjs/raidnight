import { COPY } from "@/features/raid/components/RemovedNotice/RemovedNotice.constants";
import type { IRemovedNoticeProps } from "@/features/raid/components/RemovedNotice/RemovedNotice.types";

/** The two lines of the notice: who removed the player, then their reason, or how to come back when none was given. */
export function useRemovedNotice({ removal }: IRemovedNoticeProps) {
  return {
    headline: `${removal.by}${COPY.removed}`,
    detail:
      removal.reason === null
        ? COPY.noReason
        : `${COPY.reason}${removal.reason}`
  };
}
