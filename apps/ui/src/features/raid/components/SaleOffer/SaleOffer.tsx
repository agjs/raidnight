import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { SaleLeadActions } from "@/features/raid/components/SaleLeadActions/index";
import { COPY } from "@/features/raid/components/SaleOffer/SaleOffer.constants";
import { useSaleOffer } from "@/features/raid/components/SaleOffer/SaleOffer.hooks";
import type { ISaleOfferProps } from "@/features/raid/components/SaleOffer/SaleOffer.types";

export function SaleOffer(props: ISaleOfferProps) {
  const view = useSaleOffer(props);

  return (
    <div className='mt-2 flex flex-col items-start gap-2 border-t border-hairline pt-2.5'>
      <div>
        <span className='inline-flex items-center gap-1.5 rounded-[999px] bg-brass py-1 pr-[11px] pl-2 text-[12.5px] font-extrabold whitespace-nowrap text-ink'>
          <Icon name='star' size={13} filled />
          {view.stateLabel}
          {COPY.separator}
          {view.price}
        </span>
      </div>
      <p className='m-0 max-w-[640px] text-[12.5px] leading-[1.45] text-muted'>
        {view.message}
        {view.showIfItDrops && COPY.ifItDrops}
      </p>
      {view.showBuy && (
        <Button
          size='small'
          wide
          disabled={props.buyPending}
          onClick={props.onBuy}
        >
          <Icon name='tick' />
          {COPY.buyFor}
          {view.price}
        </Button>
      )}
      {view.showLead && (
        <SaleLeadActions
          hasBuyer={view.hasBuyer}
          soldPending={props.soldPending}
          withdrawPending={props.withdrawPending}
          onClearBuyer={props.onClearBuyer}
          onMarkSold={props.onMarkSold}
          onTakeOff={props.onTakeOff}
        />
      )}
    </div>
  );
}

export default SaleOffer;
