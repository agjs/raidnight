import { longDate } from "@/lib/time/dates";
import { localDate } from "@/lib/time/dates.local";

import { COPY } from "@/features/raid/components/EntryNotice/EntryNotice.constants";
import type {
  IEntryNoticeProps,
  IEntryNoticeView
} from "@/features/raid/components/EntryNotice/EntryNotice.types";
import {
  detailOf,
  headlineOf,
  statusOf
} from "@/features/raid/components/EntryNotice/EntryNotice.utils";

export function useEntryNotice({
  requires,
  guideUrl,
  entry
}: IEntryNoticeProps): IEntryNoticeView {
  const status = statusOf(entry);
  const checkedAt = entry?.progress?.checkedAt;

  const detail = detailOf(requires, entry);
  // someone who is done has no use for the guide
  const guide =
    guideUrl === null || guideUrl === "" || status === "done" ? null : guideUrl;

  return {
    isOpen: requires.length === 0 && entry === null,
    status,
    headline: headlineOf(requires, entry),
    detail,
    checked:
      checkedAt === undefined
        ? null
        : `${COPY.checked}${longDate(localDate(new Date(checkedAt)))}${COPY.updates}`,
    guideUrl: guide,
    hasMore: detail !== null || guide !== null
  };
}
