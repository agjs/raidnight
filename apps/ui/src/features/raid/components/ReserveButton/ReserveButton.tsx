/* The reserve button on an item: Reserve, Reserved · undo, Locked, No picks left, or Not for your class. */
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/ReserveButton/ReserveButton.constants";
import { useReserveButton } from "@/features/raid/components/ReserveButton/ReserveButton.hooks";
import type { IReserveButtonProps } from "@/features/raid/components/ReserveButton/ReserveButton.types";

export function ReserveButton(props: IReserveButtonProps) {
  const { label, buttonVariant, isDisabled, handleClick } =
    useReserveButton(props);

  if (props.compact) {
    if (isDisabled || !props.reserves.picks.includes(props.itemId)) {
      return null;
    }

    return (
      <Button
        variant='quiet'
        size='small'
        aria-label={COPY.undoLabel(props.itemName)}
        onClick={handleClick}
      >
        <Icon name='undo' />
        {COPY.quickUndo}
      </Button>
    );
  }

  if (!props.canEquip) {
    return (
      <span className='text-dim'>
        {COPY.notFor}
        {props.cls}
      </span>
    );
  }

  // in a card the button fills the card's width
  return (
    <div className='[.ctx-card_&>button]:w-full'>
      <Button
        variant={buttonVariant}
        size='small'
        disabled={isDisabled}
        onClick={handleClick}
      >
        {label}
      </Button>
    </div>
  );
}

export default ReserveButton;
