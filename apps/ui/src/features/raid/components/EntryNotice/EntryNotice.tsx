/*
 * What a player must have done to enter the raid, and whether they have. One quiet row above the tabs, in the
 * app's own panel: a tick when the game says their quests are finished, a cross with the count when it says they
 * are not, a lock when it was never read. The guide sits at the end of the row.
 */
import { cn } from "@/lib/classnames/cn";

import { Button } from "@/components/ui/Button/index";
import { Card } from "@/components/ui/Card/index";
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
    <Card as='section' gap='lg' aria-label={view.headline}>
      <div className='flex flex-wrap items-center gap-x-3.5 gap-y-2.5'>
        <span
          className={cn(
            "inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-card-raised",
            TONE[view.status]
          )}
        >
          <Icon name={ICON[view.status]} size={16} />
        </span>
        <div className='min-w-[200px] flex-1 text-[14px] leading-[1.45]'>
          <b
            className='block text-[15px] text-fg'
            title={view.checked ?? undefined}
          >
            {view.headline}
          </b>
          {view.detail !== null && (
            <span className='block text-fg-soft'>{view.detail}</span>
          )}
        </div>
        {view.onCheck !== null && (
          <Button
            variant='steel'
            size='small'
            disabled={view.isChecking}
            onClick={view.onCheck}
          >
            {COPY.check}
          </Button>
        )}
        {view.guideUrl !== null && (
          <a
            className='shrink-0 text-[14px] text-fg-soft underline underline-offset-2'
            href={view.guideUrl}
            target='_blank'
            rel='noopener noreferrer'
          >
            {COPY.guide}
          </a>
        )}
      </div>
    </Card>
  );
}

export function EntryNotice(props: IEntryNoticeProps) {
  const view = useEntryNotice(props);

  return <EntryNoticeView view={view} />;
}

export default EntryNotice;
