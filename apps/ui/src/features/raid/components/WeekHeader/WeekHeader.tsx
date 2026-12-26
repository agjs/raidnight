/**
 * The toolbar of the calendar: the week's name and dates, the arrows that move between weeks, and the actions.
 */
import { StartRaidButton } from "@/components/core/StartRaidButton/index";
import { Button, NavButton } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import {
  COPY,
  NEXT_SYMBOL,
  PREVIOUS_SYMBOL
} from "@/features/raid/components/WeekGrid/WeekGrid.constants";
import { useWeekHeaderLabels } from "@/features/raid/components/WeekHeader/WeekHeader.hooks";
import type { IWeekHeaderProps } from "@/features/raid/components/WeekHeader/WeekHeader.types";

export function WeekHeader({
  title,
  countText,
  canGoBack,
  showThisWeek,
  inRaid,
  onBack,
  onForward,
  onThisWeek,
  onEdit
}: IWeekHeaderProps) {
  const labels = useWeekHeaderLabels();

  return (
    <div className='mb-3.5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3'>
      <div className='flex min-w-0 items-center gap-3.5'>
        <span className='inline-flex flex-none gap-1.5'>
          <NavButton
            size='small'
            disabled={!canGoBack}
            onClick={onBack}
            aria-label={labels.previous}
          >
            {PREVIOUS_SYMBOL}
          </NavButton>
          <NavButton size='small' onClick={onForward} aria-label={labels.next}>
            {NEXT_SYMBOL}
          </NavButton>
        </span>
        <h2 className='m-0 text-[22px] leading-[1.15]'>
          {title}
          <span className='ml-3 text-[14px] font-semibold tracking-normal text-muted max-[760px]:mt-1 max-[760px]:ml-0 max-[760px]:block'>
            {countText}
          </span>
        </h2>
      </div>
      <div className='ml-auto flex min-w-0 flex-[0_1_auto] flex-nowrap items-center justify-end gap-1.5 max-[640px]:flex-[1_1_100%] max-[640px]:flex-wrap max-[640px]:justify-stretch'>
        {showThisWeek && (
          <Button variant='quiet' size='small' onClick={onThisWeek}>
            {COPY.thisWeek}
          </Button>
        )}
        <Button variant='steel' size='small' onClick={onEdit}>
          <Icon name='times' />
          {COPY.myRaidTimes}
        </Button>
        {!inRaid && <StartRaidButton />}
      </div>
    </div>
  );
}

export default WeekHeader;
