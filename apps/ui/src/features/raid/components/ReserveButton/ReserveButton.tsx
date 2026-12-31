/* The reserve button on an item: Reserve, Reserved · undo, Locked, No picks left, or Not for your class. */
import { Button } from "@/components/ui/Button/index";

import { COPY } from "@/features/raid/components/ReserveButton/ReserveButton.constants";
import { useReserveButton } from "@/features/raid/components/ReserveButton/ReserveButton.hooks";
import type { IReserveButtonProps } from "@/features/raid/components/ReserveButton/ReserveButton.types";

export function ReserveButton(props: IReserveButtonProps) {
  const {
    label,
    buttonVariant,
    isDisabled,
    handleClick,
    canReserveAgain,
    againLabel,
    handleAgain
  } = useReserveButton(props);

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
    <div className='flex flex-wrap gap-2 [.ctx-card_&>button]:w-full'>
      <Button
        variant={buttonVariant}
        size='small'
        disabled={isDisabled}
        onClick={handleClick}
      >
        {label}
      </Button>
      {canReserveAgain && (
        <Button variant='steel' size='small' onClick={handleAgain}>
          {againLabel}
        </Button>
      )}
    </div>
  );
}

export default ReserveButton;
