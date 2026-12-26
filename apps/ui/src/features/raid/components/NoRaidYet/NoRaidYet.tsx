/*
 * What a page says in its heading when no raid is planned. A leader can start one right here, unless the page
 * already has the button in its toolbar.
 */
import { StartRaidButton } from "@/components/core/StartRaidButton/index";

import { COPY } from "@/features/raid/components/NoRaidYet/NoRaidYet.constants";
import { useNoRaidYet } from "@/features/raid/components/NoRaidYet/NoRaidYet.hooks";
import type { INoRaidYetProps } from "@/features/raid/components/NoRaidYet/NoRaidYet.types";

export function NoRaidYet({ cap, button = true }: INoRaidYetProps) {
  const { message } = useNoRaidYet();

  return (
    <>
      <div className='m-0 mb-2 text-[11px] font-extrabold tracking-[.18em] text-brass uppercase'>
        {cap}
      </div>
      <h1 className='m-0 text-[44px] leading-[1.05] tracking-[-.035em] text-fg [text-shadow:0_2px_24px_rgba(0,0,0,.7)] max-[720px]:text-[34px]'>
        {COPY.title}
      </h1>
      <p className='mt-2.5 mb-0 text-[15px] leading-[1.55] text-fg-soft [text-shadow:0_1px_16px_rgba(0,0,0,.8)]'>
        {message}
      </p>
      {button && (
        <div className='mt-[18px]'>
          <StartRaidButton size='md' />
        </div>
      )}
    </>
  );
}

export default NoRaidYet;
