// What this raid sells, in one place above the loot, whatever filter is on: every player sees every price.
import { ItemName } from "@/components/core/ItemName/index";
import { Cap } from "@/components/ui/Cap/index";

import { COPY } from "@/features/raid/components/SalesSummary/SalesSummary.constants";
import { useSalesSummary } from "@/features/raid/components/SalesSummary/SalesSummary.hooks";
import type {
  ISaleLine,
  ISalesSummaryProps
} from "@/features/raid/components/SalesSummary/SalesSummary.types";

function toSaleLine(line: ISaleLine) {
  return (
    <div
      className='relative flex min-h-[60px] w-full items-center gap-3 border-b border-hairline px-1 py-3 text-left text-fg-soft last:border-b-0'
      key={line.id}
    >
      <span className='min-w-0 flex-1'>
        {line.row ? (
          <ItemName block item={line.row.item} bossName={line.row.bossName} />
        ) : (
          <b className='block text-[15px] leading-[1.25] wrap-anywhere text-fg'>
            {line.itemName}
          </b>
        )}
        <small className='mt-px block text-[13px] text-dim'>
          {line.stateText}
          {COPY.proposedBy}
          {line.proposedBy}
        </small>
      </span>
      <span className='ml-auto flex-none text-right'>
        <b className='block text-[15px] leading-[1.25] wrap-anywhere text-fg'>
          {line.priceText}
          {COPY.gold}
        </b>
      </span>
    </div>
  );
}

export function SalesSummary(props: ISalesSummaryProps) {
  const { lines, totalText } = useSalesSummary(props);

  if (lines.length === 0) {
    return null;
  }

  const items = lines.map(toSaleLine);

  return (
    <section className='mt-4 mb-[22px] rounded-[12px] bg-card px-[18px] pt-4 pb-2'>
      <Cap as='h3' gap='md'>
        {COPY.heading}{" "}
        {totalText !== null && (
          <span className='ml-2 font-bold tracking-[.08em] text-dim'>
            {totalText}
            {COPY.totalSuffix}
          </span>
        )}
      </Cap>
      {items}
    </section>
  );
}

export default SalesSummary;
