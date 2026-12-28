import { Loading } from "@/components/core/Loading/index";

import { Awards } from "@/features/raid/components/Awards/index";
import { LineUp } from "@/features/raid/components/LineUp/index";
import { LootTab } from "@/features/raid/components/LootTab/index";
import { useRaidColumns } from "@/features/raid/components/RaidColumns/RaidColumns.hooks";
import type { IRaidColumnsProps } from "@/features/raid/components/RaidColumns/RaidColumns.types";
import { RaidSide } from "@/features/raid/components/RaidSide/index";

export function RaidColumns(props: IRaidColumnsProps) {
  const { plan, loot, reserves } = props;
  const view = useRaidColumns(props);

  return (
    <div
      className='grid grid-cols-[minmax(0,1fr)] items-start gap-x-8 gap-y-9 min-[1000px]:grid-cols-[minmax(0,1fr)_290px] [&[hidden]]:hidden'
      hidden={view.isHidden}
    >
      <div className='min-w-0'>
        {view.isLoot && <Awards raidId={plan.raid.id} loot={loot} />}
        {view.isLoot ? (
          <LootTab
            key={props.pickRequests}
            plan={plan}
            loot={loot}
            character={props.character}
            reserves={reserves}
            canHold={props.canHold}
            opensOnReserves={props.opensOnReserves && props.pickRequests === 0}
          />
        ) : (
          <LineUp
            plan={plan}
            loot={loot}
            reserves={reserves}
            editRole={props.editRole}
          />
        )}
        <Loading />
      </div>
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
  );
}

export default RaidColumns;
