/* A player takes themselves out of a raid. */
import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/CantMakeItDialog/CantMakeItDialog.constants";
import { useCantMakeItDialog } from "@/features/raid/components/CantMakeItDialog/CantMakeItDialog.hooks";
import type { ICantMakeItDialogProps } from "@/features/raid/components/CantMakeItDialog/CantMakeItDialog.types";

export function CantMakeItDialog(props: ICantMakeItDialogProps) {
  const { raid, onClose } = props;
  const { date, handleTakeOut } = useCantMakeItDialog(props);

  return (
    <Dialog labelledBy='cant-title' onClose={onClose}>
      <h2 id='cant-title' className='mt-0 mb-1.5 flex-none pr-9 text-[24px]'>
        {COPY.title}
      </h2>
      <p className='flex-none leading-[1.6] text-fg-soft'>
        {COPY.takenOutOf}
        {raid.name}
        {COPY.on}
        {date}
        {COPY.nextPlayer}
      </p>
      <p className='flex-none leading-[1.6] text-fg-soft'>{COPY.noPenalty}</p>
      <DrawerFoot>
        <Button onClick={handleTakeOut}>
          <Icon name='out' />
          {COPY.takeOut}
        </Button>
        <Button variant='steel' onClick={onClose}>
          <Icon name='undo' />
          {COPY.stay}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export default CantMakeItDialog;
