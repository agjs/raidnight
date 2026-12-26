/**
 * A raid in the calendar: a block at its hours that opens the raid.
 */
import { OpenRaidLink } from "@/components/core/OpenRaidLink/index";

import { useRaidBlockStyle } from "@/features/raid/components/WeekRaidBlock/WeekRaidBlock.hooks";
import type { IWeekRaidBlockProps } from "@/features/raid/components/WeekRaidBlock/WeekRaidBlock.types";
import { WeekStanding } from "@/features/raid/components/WeekStanding/index";

/*
 * The block lifts when its link is hovered. A proposed raid (`is-proposed` on the link) is darker and hatched, and keeps
 * its outline on hover. The standing inside is smaller on a narrow screen.
 */
const BLOCK =
  "absolute right-[5px] left-[5px] z-[2] flex flex-col gap-0.5 overflow-hidden rounded-app bg-[#3a3324] px-2.5 py-2 shadow-[0_0_0_1px_#8a7444] [transition:transform_.12s,box-shadow_.12s] group-hover:[transform:translateY(-1px)] group-[.is-proposed]:bg-[#26241d] group-[.is-proposed]:[background-image:repeating-linear-gradient(135deg,transparent_0_8px,rgba(255,255,255,.025)_8px_9px)] group-[.is-proposed]:shadow-[0_0_0_1px_var(--color-rule-strong)] group-[:not(.is-proposed):hover]:shadow-[0_0_0_1px_var(--color-brass),0_10px_22px_rgba(0,0,0,.45)] max-[760px]:right-0.5 max-[760px]:left-0.5 max-[760px]:px-2 max-[760px]:py-[7px] max-[760px]:[&>em]:gap-[5px] max-[760px]:[&>em]:text-[10.5px]";

export function WeekRaidBlock({ raid }: IWeekRaidBlockProps) {
  const style = useRaidBlockStyle(raid);

  return (
    <OpenRaidLink raidId={raid.raidId} className={raid.className}>
      <span className={BLOCK} style={style}>
        <small className='text-[11.5px] font-bold tracking-[.02em] text-brass max-[760px]:text-[10.5px]'>
          {raid.time}
        </small>
        <b className='text-[14.5px] leading-[1.2] text-fg max-[760px]:text-[13px]'>
          {raid.name}
        </b>
        <WeekStanding standing={raid.standing} />
      </span>
    </OpenRaidLink>
  );
}

export default WeekRaidBlock;
