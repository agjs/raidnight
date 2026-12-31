/*
 * Loot and reserves for the whole raid on one page: everyone's reserves, or the loot to pick from with its search,
 * cards or list, the four filters, and kinds of item.
 */
import { Button } from "@/components/ui/Button/index";

import { HoldsNotice } from "@/features/raid/components/HoldsNotice/index";
import { LootDialogs } from "@/features/raid/components/LootDialogs/index";
import { LootNav } from "@/features/raid/components/LootNav/index";
import { LootNote } from "@/features/raid/components/LootNote/index";
import { LootResults } from "@/features/raid/components/LootResults/index";
import { COPY } from "@/features/raid/components/LootTab/LootTab.constants";
import { useLootTab } from "@/features/raid/components/LootTab/LootTab.hooks";
import type { ILootTabProps } from "@/features/raid/components/LootTab/LootTab.types";
import { LootToolbar } from "@/features/raid/components/LootToolbar/index";
import { ReserveBoard } from "@/features/raid/components/ReserveBoard/index";
import { SalesSummary } from "@/features/raid/components/SalesSummary/index";

export function LootTab(props: ILootTabProps) {
  const view = useLootTab(props);

  if (view === null) {
    return null;
  }

  const emptyText = view.owned.count > 0 ? COPY.onlyOwned : view.emptyText;

  return (
    <div className='mb-[26px] min-[1000px]:grid min-[1000px]:grid-cols-[200px_minmax(0,1fr)] min-[1000px]:items-start min-[1000px]:gap-x-8 min-[1000px]:gap-y-0'>
      <LootNav
        filterItems={view.filterItems}
        kindItems={view.kindItems}
        picked={view.pickedText}
      />
      {view.isBoard ? (
        <div className='min-w-0'>
          <ReserveBoard raidId={props.plan.raid.id} loot={view.loot} />
        </div>
      ) : (
        <div className='min-w-0'>
          <HoldsNotice holds={props.plan.holds} loot={view.loot} />
          <LootToolbar
            query={view.query}
            owned={view.owned}
            onQueryChange={view.onQueryChange}
            viewMode={view.viewMode}
            onViewModeChange={view.onViewModeChange}
          />
          <SalesSummary loot={view.loot} rows={view.rows} />
          <LootNote
            filter={view.filter}
            specName={view.specName}
            cls={props.character.cls}
            bestInSlot={view.loot.bestInSlot}
            isWornKnown={view.loot.wornKnown}
          />
          <div className='mt-5'>
            <LootResults
              sections={view.sections}
              emptyText={emptyText}
              viewMode={view.viewMode}
              rowContext={view.rowContext}
            />
          </div>
          {view.more !== null && (
            <p className='mt-5 text-[14.5px] text-muted'>
              {view.more.text}{" "}
              <Button variant='link' onClick={view.more.onShow}>
                {COPY.showAll}
              </Button>
            </p>
          )}
        </div>
      )}
      <LootDialogs
        loot={view.loot}
        reserves={props.reserves}
        raidId={props.plan.raid.id}
        isConfirmed={view.isConfirmed}
        selling={view.selling}
        holding={view.holding}
        onCloseSale={view.onCloseSale}
        onCloseHold={view.onCloseHold}
      />
    </div>
  );
}

export default LootTab;
