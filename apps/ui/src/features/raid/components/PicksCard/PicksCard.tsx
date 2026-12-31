/** Your reserves: what you picked, a short list to pick from, and when the picks lock. */
import { cn } from "@/lib/classnames/cn";

import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/PicksCard/PicksCard.constants";
import { usePicksCard } from "@/features/raid/components/PicksCard/PicksCard.hooks";
import type { IPicksCardProps } from "@/features/raid/components/PicksCard/PicksCard.types";
import { PicksRow } from "@/features/raid/components/PicksRow/index";
import { ReserveButton } from "@/features/raid/components/ReserveButton/index";

export function PicksCard(props: IPicksCardProps) {
  const {
    raidId,
    reserves,
    picked,
    suggested,
    emptyText,
    foot,
    onPickFromLoot
  } = usePicksCard(props);

  const canUndo = foot.kind !== "none" && !reserves.locked;
  const isBare = picked.length === 0 && suggested.length === 0;
  const pickedList = picked.map((row) => (
    <PicksRow
      key={row.item.id}
      item={row.item}
      bossName={row.bossName}
      wantedBy={row.wantedBy}
    >
      {canUndo && (
        <ReserveButton
          raidId={raidId}
          itemId={row.item.id}
          itemName={row.item.name}
          reserves={reserves}
          canEquip
          cls=''
          compact
        />
      )}
    </PicksRow>
  ));

  const suggestedList = suggested.map((row) => (
    <PicksRow
      key={row.item.id}
      item={row.item}
      bossName={row.bossName}
      wantedBy={row.wantedBy}
    >
      <ReserveButton
        raidId={raidId}
        itemId={row.item.id}
        itemName={row.item.name}
        reserves={reserves}
        canEquip
        cls=''
      />
    </PicksRow>
  ));

  return (
    <section
      className={cn(
        "border-t border-hairline py-[22px] first:border-t-0 first:pt-0",
        // with nothing picked and nothing to suggest, a phone leaves the room to the loot: the tab says the count
        isBare && "max-[800px]:hidden"
      )}
    >
      <div className='pick-start mb-3 flex items-center justify-between gap-3'>
        <Cap as='h3'>{COPY.title}</Cap>
        <span className='inline-flex items-center gap-[5px] rounded-[99px] bg-card-raised px-[9px] py-[2px] text-[12px] font-bold text-fg'>
          {reserves.locked && <Icon name='lock' size={12} />}
          {reserves.picks.length} {COPY.of} {reserves.limit}
        </span>
      </div>
      {pickedList}
      {emptyText !== null && (
        <p className='m-0 text-[14px] leading-[1.5] text-fg-soft'>
          {emptyText}
        </p>
      )}
      {suggested.length > 0 && (
        <>
          {/* one heading for the panel: the suggestions follow as a plain line, not a second heading */}
          {picked.length > 0 && (
            <p className='pick-start mt-4 mb-2.5 text-[13.5px] text-muted'>
              {COPY.alsoGood}
            </p>
          )}
          {suggestedList}
        </>
      )}
      {foot.kind === "browse" && (
        <p className='mt-3.5 mb-0 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[13.5px] text-muted'>
          <Button variant='link' onClick={onPickFromLoot}>
            {foot.linkLabel}
            <Icon name='chevron' size={13} />
          </Button>
          <span>{foot.note}</span>
        </p>
      )}
      {foot.kind === "note" && (
        <p className='mt-3 mb-0 text-[12.5px] leading-[1.45] text-dim'>
          {foot.note}
        </p>
      )}
    </section>
  );
}

export default PicksCard;
