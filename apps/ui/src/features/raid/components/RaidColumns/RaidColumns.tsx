import { cn } from "@/lib/classnames/cn";

import { Loading } from "@/components/core/Loading/index";

import { LineUp } from "@/features/raid/components/LineUp/index";
import { LineUpSummary } from "@/features/raid/components/LineUpSummary/index";
import { LootTab } from "@/features/raid/components/LootTab/index";
import { useRaidColumns } from "@/features/raid/components/RaidColumns/RaidColumns.hooks";
import type { IRaidColumnsProps } from "@/features/raid/components/RaidColumns/RaidColumns.types";
import { RaidSide } from "@/features/raid/components/RaidSide/index";

export function RaidColumns(props: IRaidColumnsProps) {
  const { plan, reserves } = props;
  const view = useRaidColumns(props);
  const { loot } = view;

  return (
    <div
      className='grid grid-cols-[minmax(0,1fr)] items-start gap-x-8 gap-y-9 max-[999px]:gap-y-0 min-[1000px]:grid-cols-[minmax(0,1fr)_290px] [&[hidden]]:hidden'
      hidden={view.isHidden}
    >
      <div className='min-w-0'>
        {view.isLoot ? (
          <LootTab
            key={props.pickRequests}
            plan={plan}
            loot={loot}
            character={props.character}
            onToggleOwned={view.onToggleOwned}
            reserves={reserves}
            canHold={props.canHold}
            opensOnReserves={props.opensOnReserves && props.pickRequests === 0}
          />
        ) : (
          <>
            {/* on a phone a reader gets the short list first; the full line-up opens from it */}
            {view.isShort && (
              <div className='min-[1000px]:hidden'>
                <LineUpSummary plan={plan} onOpen={view.onOpenLineUp} />
              </div>
            )}
            <div className={cn(view.isShort && "max-[999px]:hidden")}>
              <LineUp
                plan={plan}
                loot={loot}
                reserves={reserves}
                editRole={props.editRole}
              />
            </div>
          </>
        )}
        <Loading />
      </div>
      <div
        className={cn(
          "flex min-w-0 flex-col gap-7",
          // on a phone a reader's reserves come before the line-up
          view.isReader ? "max-[999px]:order-first" : "max-[999px]:mt-9"
        )}
      >
        <RaidSide
          tab={view.sideTab}
          plan={plan}
          loot={loot}
          reserves={reserves}
          requests={props.requests}
          isLeader={props.isLeader}
          ended={props.ended}
          canChange={view.canChange}
          onPickFromLoot={props.onPickFromLoot}
        />
      </div>
    </div>
  );
}

export default RaidColumns;
