/*
 * Loot and reserves for the whole raid on one page: everyone's reserves, or the loot to pick from with its search,
 * cards or list, the four filters, and kinds of item.
 */
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { Seg, SegButton } from "@/components/ui/Seg/index";

import { HoldsNotice } from "@/features/raid/components/HoldsNotice/index";
import { LootDialogs } from "@/features/raid/components/LootDialogs/index";
import { LootNav } from "@/features/raid/components/LootNav/index";
import { LootNote } from "@/features/raid/components/LootNote/index";
import { LootResults } from "@/features/raid/components/LootResults/index";
import {
  COPY,
  MODE_COUNT
} from "@/features/raid/components/LootTab/LootTab.constants";
import { useLootTab } from "@/features/raid/components/LootTab/LootTab.hooks";
import type {
  ILootMode,
  ILootTabProps
} from "@/features/raid/components/LootTab/LootTab.types";
import { LootToolbar } from "@/features/raid/components/LootToolbar/index";
import { ReserveBoard } from "@/features/raid/components/ReserveBoard/index";
import { SalesSummary } from "@/features/raid/components/SalesSummary/index";

function toModeButton(mode: ILootMode) {
  return (
    <SegButton
      key={mode.key}
      on={mode.isOn}
      aria-pressed={mode.isOn}
      onClick={mode.onSelect}
    >
      <Icon name={mode.icon} />
      {mode.label}
      {mode.count !== null && <i className={MODE_COUNT}>{mode.count}</i>}
    </SegButton>
  );
}

export function LootTab(props: ILootTabProps) {
  const view = useLootTab(props);

  if (view === null) {
    return null;
  }

  const modes = view.modes.map(toModeButton);

  return (
    <div className='mb-[26px]'>
      <div className='mb-5 flex'>
        <Seg aria-label={COPY.modes}>{modes}</Seg>
      </div>
      {view.isBoard ? (
        <ReserveBoard raidId={props.plan.raid.id} loot={view.loot} />
      ) : (
        <div className='min-[1000px]:grid min-[1000px]:grid-cols-[200px_minmax(0,1fr)] min-[1000px]:items-start min-[1000px]:gap-x-8 min-[1000px]:gap-y-0'>
          <LootNav
            filterItems={view.filterItems}
            kindItems={view.kindItems}
            picked={view.pickedText}
          />
          <div className='min-w-0'>
            <HoldsNotice holds={props.plan.holds} loot={view.loot} />
            <LootToolbar
              gearReadAt={view.loot.gearReadAt}
              query={view.query}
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
                emptyText={view.emptyText}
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
