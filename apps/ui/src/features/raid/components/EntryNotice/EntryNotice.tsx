/*
 * What a player must have done to enter the raid, and whether they have: green when the game says their quests are
 * finished, red when it says they are not, neither when it was never read. Above the tabs, so it is seen in time.
 */
import { cn } from "@/lib/classnames/cn";

import { Cap } from "@/components/ui/Cap/index";
import { Card } from "@/components/ui/Card/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/EntryNotice/EntryNotice.constants";
import { useEntryNotice } from "@/features/raid/components/EntryNotice/EntryNotice.hooks";
import type { IEntryNoticeProps } from "@/features/raid/components/EntryNotice/EntryNotice.types";

export function EntryNotice(props: IEntryNoticeProps) {
  const view = useEntryNotice(props);

  if (view.isOpen) {
    return null;
  }

  const lines = view.lines.map((line) => <li key={line}>{line}</li>);

  return (
    <Card as='section' gap='lg' aria-label={COPY.title}>
      <div className='mb-1.5 flex items-center gap-2'>
        <Icon name='lock' size={14} />
        <Cap as='h2'>{COPY.title}</Cap>
      </div>
      {view.verdict !== null && (
        <p
          className={cn(
            "m-0 mb-1.5 flex items-center gap-2 font-semibold",
            view.isDone ? "text-ok" : "text-bad"
          )}
        >
          <Icon name={view.isDone ? "tick" : "close"} size={15} />
          {view.verdict}
        </p>
      )}
      <ul className='m-0 grid list-none gap-1 p-0 text-[14px] text-fg-soft'>
        {lines}
      </ul>
      {view.guideUrl !== null && (
        <a
          className='mt-2 inline-block text-[14px] text-fg-soft'
          href={view.guideUrl}
          target='_blank'
          rel='noopener noreferrer'
        >
          {COPY.guide}
        </a>
      )}
      {view.checked !== null && (
        <p className='m-0 mt-2 text-[12.5px] text-dim'>{view.checked}</p>
      )}
    </Card>
  );
}

export default EntryNotice;
