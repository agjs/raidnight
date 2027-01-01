import { itemKindOf } from "@/components/core/GameIcon/GameIcon.utils";
import { GameIcon } from "@/components/core/GameIcon/index";
import { ItemLink } from "@/components/core/ItemLink/index";
import { ItemTooltip } from "@/components/core/ItemTooltip/index";
import { PlayerLinks } from "@/components/core/PlayerLink/index";

import { ItemActions } from "@/features/raid/components/ItemActions/index";
import { COPY } from "@/features/raid/components/LootCard/LootCard.constants";
import { useLootCard } from "@/features/raid/components/LootCard/LootCard.hooks";
import type { ILootCardProps } from "@/features/raid/components/LootCard/LootCard.types";
import { LootUpgrade } from "@/features/raid/components/LootUpgrade/index";
import { SaleBlock } from "@/features/raid/components/SaleBlock/index";

// `ctx-card` marks the card's action column: the reserve button fills it and the leader's actions turn into quiet words.
export function LootCard(props: ILootCardProps) {
  const view = useLootCard(props);
  const { raidId, row, loot, you, holdable } = props;

  return (
    <div className={view.className}>
      <div className='flex items-start gap-3'>
        <GameIcon
          icon={row.item.icon}
          size={44}
          className='size-11 flex-none rounded-[9px] border border-rule-strong bg-card-raised'
          kind={itemKindOf(row.item.type, row.item.slot)}
        />
        <div className='min-w-0 flex-1'>
          {view.tag !== null && (
            <div className='mb-[3px] text-[10.5px] font-extrabold tracking-[.12em] text-brass uppercase'>
              {view.tag}
            </div>
          )}
          <div className='flex items-start justify-between gap-2'>
            <b
              className='block text-[15.5px] leading-[1.25]'
              style={view.nameStyle}
            >
              {row.item.name}
            </b>
            <ItemLink item={row.item} look='mark' />
          </div>
        </div>
      </div>
      <LootUpgrade upgrade={row.item.upgrade} />
      <div className='border-t border-hairline pt-3'>
        <ItemTooltip item={row.item} bossName={row.bossName} nameless />
      </div>
      {view.others.length > 0 && (
        <p className='my-0 text-[12.5px] text-dim'>
          {COPY.alsoReservedBy}
          <PlayerLinks names={view.others} />
        </p>
      )}
      {view.holdReason !== null && (
        <div className='mt-1.5 text-[12.5px] text-dim'>{view.holdReason}</div>
      )}
      <SaleBlock
        raidId={raidId}
        row={row}
        loot={loot}
        you={you}
        holdable={holdable}
      />
      <div className='ctx-card mt-auto flex flex-col gap-1.5'>
        <ItemActions {...props} />
      </div>
    </div>
  );
}

export default LootCard;
