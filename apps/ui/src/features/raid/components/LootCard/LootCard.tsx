import { itemKindOf } from "@/components/core/GameIcon/GameIcon.utils";
import { GameIcon } from "@/components/core/GameIcon/index";
import { ItemLink } from "@/components/core/ItemLink/index";
import { PlayerLinks } from "@/components/core/PlayerLink/index";

import { ItemActions } from "@/features/raid/components/ItemActions/index";
import { COPY } from "@/features/raid/components/LootCard/LootCard.constants";
import { useLootCard } from "@/features/raid/components/LootCard/LootCard.hooks";
import type { ILootCardProps } from "@/features/raid/components/LootCard/LootCard.types";
import { LootCardBody } from "@/features/raid/components/LootCardBody/index";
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
          <b
            className='block text-[15.5px] leading-[1.25]'
            style={view.nameStyle}
          >
            {row.item.name}
          </b>
          <div className='mt-0.5 flex items-center gap-2'>
            <small className='block text-[12.5px] text-muted'>
              {view.lines.what}
            </small>
            <ItemLink item={row.item} look='mark' />
          </div>
        </div>
      </div>
      <LootUpgrade upgrade={row.item.upgrade} />
      <LootCardBody lines={view.lines} />
      <p className='mt-3 mb-0 max-w-[640px] text-[14px] text-muted'>
        {view.dropLine}
        {view.others.length > 0 && (
          <>
            {" "}
            {COPY.alsoReservedBy}
            <PlayerLinks names={view.others} />
          </>
        )}
      </p>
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
