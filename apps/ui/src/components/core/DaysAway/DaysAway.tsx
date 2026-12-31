/**
 * Single days away: the coming days the player usually raids on, each a toggle. A day that is away takes the player
 * out for that date only; the usual week stays as it is.
 */
import { COPY } from "@/components/core/DaysAway/DaysAway.constants";
import { useDaysAway } from "@/components/core/DaysAway/DaysAway.hooks";
import type { IDayAwayView } from "@/components/core/DaysAway/DaysAway.types";
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";

function renderDays(days: IDayAwayView[]) {
  return days.map((day) => (
    <Button
      key={day.date}
      variant='quiet'
      size='small'
      on={day.away}
      aria-label={day.label}
      onClick={day.toggle}
    >
      {day.weekday} {day.day}
    </Button>
  ));
}

function DaysAway() {
  const view = useDaysAway();

  if (view === null) {
    return null;
  }

  return (
    <section className='mt-8'>
      <Cap gap='sm'>{COPY.title}</Cap>
      <p className='mt-0 mb-3 text-[14px] text-muted'>
        {view.days.length > 0 ? COPY.hint : COPY.none}
      </p>
      <div className='flex flex-wrap gap-2'>{renderDays(view.days)}</div>
    </section>
  );
}

export default DaysAway;
