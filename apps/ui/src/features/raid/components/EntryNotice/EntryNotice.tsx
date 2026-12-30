/*
 * What a player must have done to enter the raid, and whether they have. One bordered row above the tabs, with no
 * fill: a small word for the state, the item's name, and a mark for each quest of the chain so how far they are is
 * seen at a glance. The actions sit at the end of the row.
 */
import { cn } from "@/lib/classnames/cn";

import { Button, LinkButton } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/EntryNotice/EntryNotice.constants";
import { useEntryNotice } from "@/features/raid/components/EntryNotice/EntryNotice.hooks";
import type {
  IEntryNoticeProps,
  IEntryNoticeView,
  IEntryStep
} from "@/features/raid/components/EntryNotice/EntryNotice.types";

const ICON = { done: "tick", missing: "close", unknown: "lock" } as const;

const TONE = {
  done: "text-ok",
  missing: "text-bad",
  unknown: "text-dim"
} as const;

const EDGE = {
  done: "border-ok/35",
  missing: "border-2 border-bad/45",
  unknown: "border-rule"
} as const;

function EntrySteps({ steps }: { steps: IEntryStep[] }) {
  const marks = steps.map((step) => (
    <i
      key={step.key}
      className={cn(
        "h-[5px] w-3 rounded-[1px]",
        step.done ? "bg-ivory" : "bg-rule"
      )}
    />
  ));

  return <span className='flex items-center gap-[3px]'>{marks}</span>;
}

export function EntryNoticeView({ view }: { view: IEntryNoticeView }) {
  if (view.isOpen) {
    return null;
  }

  return (
    <section
      aria-label={view.label}
      className={cn(
        "mb-[18px] flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[10px] border px-4 py-3",
        EDGE[view.status]
      )}
    >
      <span
        className={cn(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-current",
          TONE[view.status]
        )}
      >
        <Icon name={ICON[view.status]} size={15} />
      </span>
      <div className='min-w-[200px] flex-1 leading-[1.4]'>
        <span
          className={cn(
            "block text-[11px] font-bold tracking-[.14em] uppercase",
            TONE[view.status]
          )}
        >
          {view.label}
        </span>
        <span
          className='flex flex-wrap items-center gap-x-3 gap-y-1'
          title={view.checked ?? undefined}
        >
          <b className='text-[15.5px] text-fg'>{view.headline}</b>
          {view.count !== null && (
            <>
              <EntrySteps steps={view.steps} />
              <span className='text-[13px] text-muted tabular-nums'>
                {view.count}
              </span>
            </>
          )}
        </span>
        {view.detail !== null && (
          <span className='block text-[13.5px] text-dim'>{view.detail}</span>
        )}
      </div>
      <div className='flex shrink-0 flex-wrap items-center gap-2'>
        {view.onCheck !== null && (
          <Button
            variant='steel'
            size='small'
            disabled={view.isChecking}
            onClick={view.onCheck}
          >
            <Icon name='undo' />
            {view.checkLabel}
          </Button>
        )}
        {view.guideUrl !== null && (
          <LinkButton
            variant='steel'
            size='small'
            href={view.guideUrl}
            target='_blank'
            rel='noopener noreferrer'
          >
            <Icon name='open' />
            {COPY.guide}
          </LinkButton>
        )}
        {view.onClose !== null && (
          <Button
            variant='ghost'
            size='icon'
            aria-label={COPY.close}
            onClick={view.onClose}
          >
            <Icon name='close' />
          </Button>
        )}
      </div>
    </section>
  );
}

export function EntryNotice(props: IEntryNoticeProps) {
  const view = useEntryNotice(props);

  return <EntryNoticeView view={view} />;
}

export default EntryNotice;
