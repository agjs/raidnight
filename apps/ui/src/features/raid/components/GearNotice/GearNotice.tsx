/*
 * What a player reads on a raid whose gear bar their character does not reach, where their answer buttons would
 * be: their own score against the bar, and what they can do. Asking to join puts them on the leaders' list; a
 * leader can let them in. A character that is not verified has the Battle.net button in the line under the top
 * bar, on this page as on every other, so it is not repeated here. Never a judgement of the player: two numbers
 * and a way forward.
 */
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/GearNotice/GearNotice.constants";
import { useGearNotice } from "@/features/raid/components/GearNotice/GearNotice.hooks";
import type {
  IGearNoticeProps,
  IGearNoticeViewProps
} from "@/features/raid/components/GearNotice/GearNotice.types";

export function GearNoticeView({ view }: IGearNoticeViewProps) {
  return (
    <div className='mt-4 max-w-[560px] text-[14px] leading-[1.5] [text-shadow:0_1px_14px_rgba(0,0,0,.85)]'>
      <b className='block text-fg'>{view.headline}</b>
      <span className='block text-fg-soft'>{view.detail}</span>
      {view.canAsk && (
        <div className='mt-3 flex flex-wrap gap-2'>
          <Button
            variant='steel'
            size='small'
            disabled={view.isPending}
            onClick={view.onAsk}
          >
            <Icon name='tick' />
            {COPY.ask}
          </Button>
        </div>
      )}
    </div>
  );
}

export function GearNotice(props: IGearNoticeProps) {
  const view = useGearNotice(props);

  return <GearNoticeView view={view} />;
}

export default GearNotice;
