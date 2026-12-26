import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/HoldControls/HoldControls.constants";
import { useHoldControls } from "@/features/raid/components/HoldControls/HoldControls.hooks";
import type { IHoldControlsProps } from "@/features/raid/components/HoldControls/HoldControls.types";

/*
 * The actions sit in a drop's card (`ctx-card` on the card's action column) or in its list row (`ctx-list`).
 * In a card the hold and sell actions are two quiet words under each other's gap; in a row they are as tall as the row's button.
 */
export function HoldControls(props: IHoldControlsProps) {
  const view = useHoldControls(props);

  if (view.held) {
    return (
      <div className='[.ctx-card_&>button]:w-full'>
        <Button
          variant='quiet'
          size='small'
          disabled={view.releasePending}
          onClick={view.onRelease}
        >
          <Icon name='close' />
          {COPY.removeHold}
        </Button>
      </div>
    );
  }

  return (
    <div className='flex flex-wrap gap-1 [.ctx-card_&]:justify-center [.ctx-card_&]:gap-[22px] [.ctx-card_&]:pt-0.5'>
      <Button variant='quiet' size='small' onClick={view.onHold}>
        <Icon name='lock' />
        {COPY.hold}
      </Button>
      <Button variant='quiet' size='small' onClick={view.onSell}>
        <Icon name='star' />
        {COPY.sell}
      </Button>
    </div>
  );
}

export default HoldControls;
