/**
 * The calendar: one raid week across, the hours of a raid night down. A raid week runs from the weekly reset to the
 * day before the next one, because raids are planned and locked out per reset.
 *  - A raid is a block at its hours; it opens the raid. A raid that runs past midnight stays one block.
 *  - The hours you are usually free are tinted behind, to read a raid against. They are not changed here: that is
 *    "My raid times" in the toolbar, because a calendar is good at showing and poor at asking.
 *  - "Not this day" under a date takes you out for that one day only.
 *  - Raids after this week are listed under it as "Later"; the ended ones under those, as "Past raids".
 */
import { PastRaids } from "@/features/raid/components/PastRaids/index";
import { WeekDayColumn } from "@/features/raid/components/WeekDayColumn/index";
import { WeekDayHead } from "@/features/raid/components/WeekDayHead/index";
import { COPY } from "@/features/raid/components/WeekGrid/WeekGrid.constants";
import {
  useWeekGridEditing,
  useWeekGridLayout,
  useWeekGridScroller
} from "@/features/raid/components/WeekGrid/WeekGrid.hooks";
import type { IWeekGridProps } from "@/features/raid/components/WeekGrid/WeekGrid.types";
import { WeekHeader } from "@/features/raid/components/WeekHeader/index";
import { WeekLater } from "@/features/raid/components/WeekLater/index";
import { WeekTimesDialog } from "@/features/raid/components/WeekTimesDialog/index";

export function WeekGrid(props: IWeekGridProps) {
  const layout = useWeekGridLayout(props);
  const editing = useWeekGridEditing();
  const scroller = useWeekGridScroller(layout.page);
  const dayHeads = layout.dayHeads.map((day) => (
    <WeekDayHead key={day.date} day={day} />
  ));
  const timeLabels = layout.timeLabels.map((time) => (
    <span
      key={time.hour}
      className='h-[var(--row)] pt-1 pr-2 text-right text-[11.5px] text-dim tabular-nums max-[760px]:pr-1.5 max-[760px]:text-[10.5px]'
    >
      {time.label}
    </span>
  ));
  const columns = layout.columns.map((column) => (
    <WeekDayColumn key={column.date} column={column} />
  ));

  return (
    <section className='mt-2 mb-10 select-none' aria-label={COPY.sectionLabel}>
      <WeekHeader
        title={layout.title}
        countText={layout.countText}
        canGoBack={layout.canGoBack}
        showThisWeek={layout.showThisWeek}
        inRaid={props.inRaid === true}
        onBack={layout.goBack}
        onForward={layout.goForward}
        onThisWeek={layout.goThisWeek}
        onEdit={editing.openEditor}
      />

      <div
        className='[scrollbar-width:thin] [scrollbar-color:var(--color-rule-strong)_transparent] overflow-x-auto overscroll-contain rounded-[14px] border border-rule max-[760px]:rounded-[10px]'
        ref={scroller}
      >
        <div
          className='grid grid-cols-[54px_repeat(7,minmax(0,1fr))] bg-page max-[760px]:w-max max-[760px]:grid-cols-[40px_repeat(7,104px)]'
          style={layout.gridStyle}
        >
          <div className='sticky left-0 z-[6] border-b border-rule bg-page' />
          {dayHeads}
          <div className='sticky left-0 z-[3] flex flex-col bg-page'>
            {timeLabels}
          </div>
          {columns}
        </div>
      </div>

      {layout.later.length > 0 && <WeekLater later={layout.later} />}

      <PastRaids />

      {editing.isEditing && (
        <WeekTimesDialog usual={props.usual} onClose={editing.closeEditor} />
      )}
    </section>
  );
}

export default WeekGrid;
