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
  detailOf,
  headlineOf,
  statusOf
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
      // a tick on the page says it worked; only a reading that changed nothing needs words
      onSuccess: (answer) => {
        toast(answer.status === "synced" ? COPY.stillShort : COPY.noAnswer);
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
    headline: headlineOf(requires, entry),
    detail,
    onCheck: status === "missing" ? onCheck : null,
    isChecking: check.isPending,
    checked:
      checkedAt === undefined
        ? null
        : `${COPY.checked}${longDate(localDate(new Date(checkedAt)))}${COPY.updates}`,
    guideUrl: guide
  };
}
