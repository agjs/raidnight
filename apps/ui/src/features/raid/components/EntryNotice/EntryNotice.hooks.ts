import { longDate } from "@/lib/time/dates";
import { localDate } from "@/lib/time/dates.local";

import { useToast } from "@/components/ui/Toast/index";

import { useCheckEntryMutation } from "@/features/raid/Raid.entry.mutations";
import { COPY } from "@/features/raid/components/EntryNotice/EntryNotice.constants";
import type {
  IEntryNoticeProps,
  IEntryNoticeView
} from "@/features/raid/components/EntryNotice/EntryNotice.types";
import {
  countOf,
  detailOf,
  headlineOf,
  labelOf,
  statusOf,
  stepsOf
} from "@/features/raid/components/EntryNotice/EntryNotice.utils";

export function useEntryNotice({
  raidId,
  requires,
  guideUrl,
  entry
}: IEntryNoticeProps): IEntryNoticeView {
  const status = statusOf(entry);
  const check = useCheckEntryMutation();
  const toast = useToast();

  const onCheck = () => {
    check.mutate([raidId], {
      // the box itself shows a reading that worked; only one that did not needs words
      onSuccess: (answer) => {
        if (answer.status !== "synced") {
          toast(answer.status === "unknown" ? COPY.notKnown : COPY.noAnswer);
        }
      },
      onError: (error) => {
        toast(error.message);
      }
    });
  };

  const checkedAt = entry?.progress?.checkedAt;

  const detail = detailOf(requires, entry);
  // someone who is done has no use for the guide
  const guide =
    guideUrl === null || guideUrl === "" || status === "done" ? null : guideUrl;

  return {
    isOpen: requires.length === 0 && entry === null,
    status,
    label: labelOf(entry),
    headline: headlineOf(requires, entry),
    steps: stepsOf(entry),
    count: countOf(entry),
    detail,
    onCheck: entry !== null && status !== "done" ? onCheck : null,
    checkLabel: status === "unknown" ? COPY.checkFirst : COPY.check,
    isChecking: check.isPending,
    checked:
      checkedAt === undefined
        ? null
        : `${COPY.checked}${longDate(localDate(new Date(checkedAt)))}${COPY.updates}`,
    guideUrl: guide
  };
}
