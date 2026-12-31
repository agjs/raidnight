/*
 * What a player reads on a raid a leader took them out of, where their answer buttons would be: who did it and the
 * reason they gave. There is nothing to press: only a leader can add them back.
 */
import { useRemovedNotice } from "@/features/raid/components/RemovedNotice/RemovedNotice.hooks";
import type { IRemovedNoticeProps } from "@/features/raid/components/RemovedNotice/RemovedNotice.types";

export function RemovedNotice(props: IRemovedNoticeProps) {
  const { headline, detail } = useRemovedNotice(props);

  return (
    <div className='mt-4 max-w-[560px] text-[14px] leading-[1.5] [text-shadow:0_1px_14px_rgba(0,0,0,.85)]'>
      <b className='block text-fg'>{headline}</b>
      <span className='block text-fg-soft'>{detail}</span>
    </div>
  );
}

export default RemovedNotice;
