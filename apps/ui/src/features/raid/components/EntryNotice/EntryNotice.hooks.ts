import { longDate } from "@/lib/time/dates";
import { localDate } from "@/lib/time/dates.local";

import { COPY } from "@/features/raid/components/EntryNotice/EntryNotice.constants";
import type { IEntryNoticeProps } from "@/features/raid/components/EntryNotice/EntryNotice.types";
import {
  linesOf,
  statusOf,
  verdictOf
} from "@/features/raid/components/EntryNotice/EntryNotice.utils";

export function useEntryNotice({
  requires,
  guideUrl,
  entry
}: IEntryNoticeProps) {
  const status = statusOf(entry);
  const checkedAt = entry?.progress?.checkedAt;

  return {
    isOpen: requires.length === 0,
    isDone: status === "done",
    verdict: verdictOf(entry),
    lines: linesOf(requires, entry),
    // only someone who is told "not yet" wonders how fresh that is, or needs the guide
    checked:
      status === "missing" && checkedAt !== undefined
        ? `${COPY.checked}${longDate(localDate(new Date(checkedAt)))}${COPY.updates}`
        : null,
    guideUrl: guideUrl === "" || status === "done" ? null : guideUrl
  };
}
