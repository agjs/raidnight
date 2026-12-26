/**
 * One day's column in the grid: the hour lines, the free stretches, the raids, and whether the day is away.
 */
import { cn } from "@/lib/classnames/cn";

import { useWeekDayColumnClass } from "@/features/raid/components/WeekDayColumn/WeekDayColumn.hooks";
import type { IWeekDayColumnProps } from "@/features/raid/components/WeekDayColumn/WeekDayColumn.types";
import { COPY } from "@/features/raid/components/WeekGrid/WeekGrid.constants";
import { WeekRaidBlock } from "@/features/raid/components/WeekRaidBlock/index";

// a stretch of hours you are usually free: a dashed outline behind the raids, fainter on a day that has passed
const FREE_RUN =
  "pointer-events-none absolute right-[5px] left-[5px] my-[3px] box-border overflow-hidden rounded-[8px] border border-dashed border-[rgba(213,183,119,.45)] px-1.5 pt-[7px] text-center text-[12px] leading-[1.3] font-medium text-muted";

export function WeekDayColumn({ column }: IWeekDayColumnProps) {
  const className = useWeekDayColumnClass(column);
  const lines = column.hours.map((hour) => (
    <i
      key={hour}
      className='block h-[var(--row)] border-t border-hairline first:border-t-0'
    />
  ));
  const freeRuns = column.freeRuns.map((run) => (
    <span
      key={run.key}
      className={cn(FREE_RUN, column.isPast && "opacity-35")}
      style={run.style}
    >
      <b className='block text-[10.5px] font-extrabold tracking-[.1em] text-brass uppercase'>
        {COPY.youAreFree}
      </b>
      {`${run.from} ${COPY.to} ${run.to}`}
    </span>
  ));
  const raids = column.raids.map((raid) => (
    <WeekRaidBlock key={raid.key} raid={raid} />
  ));

  return (
    <div className={className} style={column.style}>
      {lines}
      {freeRuns}
      {column.away && (
        <span className='pointer-events-none absolute top-2 right-0 left-0 text-center text-[12px] font-bold text-muted'>
          {COPY.away}
        </span>
      )}
      {raids}
    </div>
  );
}

export default WeekDayColumn;
