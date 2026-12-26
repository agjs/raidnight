import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/SaleLeadActions/SaleLeadActions.constants";
import { useSaleLeadActions } from "@/features/raid/components/SaleLeadActions/SaleLeadActions.hooks";
import type { ISaleLeadActionsProps } from "@/features/raid/components/SaleLeadActions/SaleLeadActions.types";

export function SaleLeadActions(props: ISaleLeadActionsProps) {
  const view = useSaleLeadActions(props);

  return (
    <div className='flex flex-wrap gap-1'>
      {view.hasBuyer && (
        <Button
          variant='quiet'
          size='small'
          disabled={view.withdrawPending}
          onClick={view.onClearBuyer}
        >
          <Icon name='undo' />
          {COPY.clearBuyer}
        </Button>
      )}
      {view.hasBuyer && (
        <Button
          variant='quiet'
          size='small'
          disabled={view.soldPending}
          onClick={view.onMarkSold}
        >
          <Icon name='tick' />
          {COPY.markSold}
        </Button>
      )}
      <Button
        variant='quiet'
        size='small'
        disabled={view.withdrawPending}
        onClick={view.onTakeOff}
      >
        <Icon name='close' />
        {COPY.takeOff}
      </Button>
    </div>
  );
}

export default SaleLeadActions;
