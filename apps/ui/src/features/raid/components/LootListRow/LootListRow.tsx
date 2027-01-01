import { itemKindOf } from "@/components/core/GameIcon/GameIcon.utils";
import { GameIcon } from "@/components/core/GameIcon/index";
import { ItemName } from "@/components/core/ItemName/index";
import { PlayerLinks } from "@/components/core/PlayerLink/index";

import { ItemActions } from "@/features/raid/components/ItemActions/index";
import { COPY } from "@/features/raid/components/LootListRow/LootListRow.constants";
import { useLootListRow } from "@/features/raid/components/LootListRow/LootListRow.hooks";
import type { ILootListRowProps } from "@/features/raid/components/LootListRow/LootListRow.types";
import { LootUpgrade } from "@/features/raid/components/LootUpgrade/index";
import { SaleBlock } from "@/features/raid/components/SaleBlock/index";

// `ctx-list` marks the row's actions: the buttons in it are as tall as the row's reserve choice.
export function LootListRow(props: ILootListRowProps) {
  const view = useLootListRow(props);
  const { raidId, row, loot, you, holdable } = props;

  return (
    <div className={view.className} data-name={view.searchName}>
      <div className='relative min-w-0 flex-1 max-[801px]:has-[.item-picture]:min-h-10 max-[801px]:has-[.item-picture]:pl-13'>
        <ItemName
          item={row.item}
          bossName={row.bossName}
          picture={
            <GameIcon
              icon={row.item.icon}
              size={44}
              className='item-picture absolute top-1/2 left-0 size-10 -translate-y-1/2 rounded-[8px] border border-rule-strong bg-card-raised min-[801px]:hidden'
              kind={itemKindOf(row.item.type, row.item.slot)}
            />
          }
        />
        <small className='mt-px block text-[13px] text-dim'>{view.meta}</small>
        <LootUpgrade upgrade={row.item.upgrade} />
        {view.stats !== null && (
          <small className='mt-px block text-[13px] text-fg-soft max-[800px]:hidden'>
            {view.stats}
          </small>
        )}
        {view.tag !== null && (
          <small className="mt-[5px] block text-[11px] font-extrabold tracking-[.12em] whitespace-nowrap text-brass uppercase before:content-['★_']">
            {view.tag}
          </small>
        )}
        {view.holdReason !== null && (
          <small className='mt-px block text-[13px] text-dim'>
            {view.holdReason}
          </small>
        )}
        {view.others.length > 0 && (
          <small className='mt-px block text-[13px] text-dim'>
            {COPY.alsoReservedBy}
            <PlayerLinks names={view.others} />
          </small>
        )}
        <SaleBlock
          raidId={raidId}
          row={row}
          loot={loot}
          you={you}
          holdable={holdable}
        />
      </div>
      <div className='ctx-list flex flex-none flex-wrap justify-end gap-2 max-[800px]:max-w-[46%]'>
        <ItemActions {...props} />
      </div>
    </div>
  );
}

export default LootListRow;
