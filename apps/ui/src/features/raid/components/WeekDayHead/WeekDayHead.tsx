/**
 * The header cell of one day: its name and number, and either the away mark or what happened that day.
 */
import { cn } from "@/lib/classnames/cn";

import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { useWeekDayAway } from "@/features/raid/components/WeekDayHead/WeekDayHead.hooks";
import type { IWeekDayHeadProps } from "@/features/raid/components/WeekDayHead/WeekDayHead.types";
import { COPY } from "@/features/raid/components/WeekGrid/WeekGrid.constants";

// `wk-day`, `today` and `focus` stay as hooks: a week that scrolls sideways opens on that day (WeekGrid.hooks).
const DAY =
  "relative z-[4] flex flex-col items-center gap-1 border-b border-l border-rule px-1 pt-3 pb-2.5";
const WEEKDAY =
  "text-[11px] font-extrabold tracking-[.12em] uppercase max-[760px]:text-[10.5px] max-[760px]:tracking-[.1em]";
const NUMBER =
  "grid size-9 min-w-0 place-items-center rounded-full text-[20px] leading-none tracking-[-.02em] max-[760px]:size-7 max-[760px]:text-[15px]";

// today's name is brass and its number sits on a brass disc; a past day is dimmed
function toneClass(
  isToday: boolean,
  isPast: boolean,
  part: "name" | "number"
): string {
  if (isPast) {
    return "text-dim";
  }

  if (isToday) {
    return part === "name" ? "text-brass" : "bg-brass text-center text-ink";
  }

  return part === "name" ? "text-muted" : "text-fg";
}

export function WeekDayHead({ day }: IWeekDayHeadProps) {
  const toggleAway = useWeekDayAway(day);

  return (
    <div
      className={cn(
        "wk-day",
        DAY,
        day.isToday ? "today" : "bg-page",
        day.isFocus && "focus"
      )}
    >
      <span className={cn(WEEKDAY, toneClass(day.isToday, day.isPast, "name"))}>
        {day.weekdayText}
      </span>
      <b className={cn(NUMBER, toneClass(day.isToday, day.isPast, "number"))}>
        {day.dayNumber}
      </b>
      {day.canAway ? (
        <Button
          variant='quiet'
          size='small'
          aria-pressed={day.away}
          onClick={toggleAway}
        >
          <Icon name={day.away ? "undo" : "out"} />
          {day.away ? COPY.awayUndo : COPY.markAway}
        </Button>
      ) : (
        <span className='mt-1 py-0.5 text-[11.5px] font-semibold text-ok max-[760px]:text-[11px]'>
          {day.wasText}
        </span>
      )}
    </div>
  );
}

export default WeekDayHead;
