/*
 * What a player must have done to enter the raid, and whether they have, in the raid's header beside the gear
 * notice: a tick when the game says their quests are finished, a cross with the count when it says they are not,
 * a lock when it was never read. One line and at most one more; no box.
 */
import { cn } from "@/lib/classnames/cn";

import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/EntryNotice/EntryNotice.constants";
import { useEntryNotice } from "@/features/raid/components/EntryNotice/EntryNotice.hooks";
import type {
  IEntryNoticeProps,
  IEntryNoticeView
} from "@/features/raid/components/EntryNotice/EntryNotice.types";

const ICON = { done: "tick", missing: "close", unknown: "lock" } as const;

const TONE = {
  done: "text-ok",
  missing: "text-bad",
  unknown: "text-dim"
} as const;

export function EntryNoticeView({ view }: { view: IEntryNoticeView }) {
  if (view.isOpen) {
    return null;
  }

  return (
    <div className='mt-4 max-w-[560px] text-[14px] leading-[1.5] [text-shadow:0_1px_14px_rgba(0,0,0,.85)]'>
      <b
        className='flex items-center gap-2 text-fg'
        title={view.checked ?? undefined}
      >
        <span className={cn("inline-flex", TONE[view.status])}>
          <Icon name={ICON[view.status]} size={14} />
        </span>
        {view.headline}
      </b>
      {view.hasMore && (
        <span className='block text-fg-soft'>
          {view.detail}
          {view.guideUrl !== null && (
            <a
              className='ml-1.5 underline underline-offset-2'
              href={view.guideUrl}
              target='_blank'
              rel='noopener noreferrer'
            >
              {COPY.guide}
            </a>
          )}
        </span>
      )}
    </div>
  );
}

export function EntryNotice(props: IEntryNoticeProps) {
  const view = useEntryNotice(props);

  return <EntryNoticeView view={view} />;
}

export default EntryNotice;
