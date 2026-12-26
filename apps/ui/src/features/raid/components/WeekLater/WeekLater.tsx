/**
 * The raids after the week on screen, listed under the grid with their date and your standing.
 */
import { OpenRaidLink } from "@/components/core/OpenRaidLink/index";

import { useWeekLaterLabel } from "@/features/raid/components/WeekLater/WeekLater.hooks";
import type { IWeekLaterProps } from "@/features/raid/components/WeekLater/WeekLater.types";
import { WeekStanding } from "@/features/raid/components/WeekStanding/index";

export function WeekLater({ later }: IWeekLaterProps) {
  const label = useWeekLaterLabel();
  const items = later.map((item) => (
    <OpenRaidLink
      key={item.key}
      raidId={item.raidId}
      className='inline-flex items-center gap-2 rounded-[999px] bg-panel px-3 py-[7px] text-[13.5px] text-fg-soft no-underline hover:text-fg hover:shadow-[0_0_0_1px_var(--color-brass)] [&>em]:mt-0'
    >
      <b className='text-fg'>{item.name}</b> {item.text}
      <WeekStanding standing={item.standing} />
    </OpenRaidLink>
  ));

  return (
    <p className='mt-4 mb-0 flex flex-wrap items-center gap-x-3 gap-y-2'>
      <span className='text-[11px] font-extrabold tracking-[.18em] text-brass uppercase'>
        {label}
      </span>
      {items}
    </p>
  );
}

export default WeekLater;
