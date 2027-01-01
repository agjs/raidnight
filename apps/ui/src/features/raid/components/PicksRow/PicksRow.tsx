/** One item in the reserves panel, with its boss and whatever can be done with it. */
import { ItemName } from "@/components/core/ItemName/index";

import { LootUpgrade } from "@/features/raid/components/LootUpgrade/index";
import { usePicksRow } from "@/features/raid/components/PicksRow/PicksRow.hooks";
import type { IPicksRowProps } from "@/features/raid/components/PicksRow/PicksRow.types";

/*
 * A row has a hairline above it, except the first after the card's heading or after the "also good" line
 * (both carry `pick-start`).
 */
export function PicksRow(props: IPicksRowProps) {
  const { item, bossName, wantedBy, timesText, children } = usePicksRow(props);

  return (
    <div className='flex items-center gap-2.5 border-t border-hairline py-2.5 [.pick-start+&]:border-t-0 [.pick-start+&]:pt-0'>
      <div className='min-w-0 flex-1 text-left text-[14.5px]'>
        <ItemName size='small' block item={item} bossName={bossName} />
        <LootUpgrade upgrade={item.upgrade} />
        <small className='block text-[12.5px] text-dim'>
          {bossName}
          {wantedBy}
        </small>
      </div>
      {timesText !== "" && (
        <span className='rounded-[99px] bg-card-raised px-[9px] py-[2px] text-[12px] font-bold text-brass'>
          {timesText}
        </span>
      )}
      {children}
    </div>
  );
}

export default PicksRow;
