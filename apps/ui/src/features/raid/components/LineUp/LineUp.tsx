/*
 * The line-up: the boss strip and the chosen boss with its roster (by role or as in-game parties). The panel on
 * the right is RaidSide, which the raid page renders once for both tabs.
 */
import { AssignPlayerDialog } from "@/features/raid/components/AssignPlayerDialog/index";
import { BossChanges } from "@/features/raid/components/BossChanges/index";
import { BossHeader } from "@/features/raid/components/BossHeader/index";
import { BossStrip } from "@/features/raid/components/BossStrip/index";
import { EntryList } from "@/features/raid/components/EntryList/index";
import { GearList } from "@/features/raid/components/GearList/index";
import { useLineUp } from "@/features/raid/components/LineUp/LineUp.hooks";
import type { ILineUpProps } from "@/features/raid/components/LineUp/LineUp.types";
import { LineUpEditBar } from "@/features/raid/components/LineUpEditBar/index";
import { LineUpParties } from "@/features/raid/components/LineUpParties/index";
import { RaidBuffs } from "@/features/raid/components/RaidBuffs/index";
import { RemovePlayerDialog } from "@/features/raid/components/RemovePlayerDialog/index";
import { RemovedList } from "@/features/raid/components/RemovedList/index";
import { RoleGroup } from "@/features/raid/components/RoleGroup/index";
import { SittingOut } from "@/features/raid/components/SittingOut/index";
import { StandbyList } from "@/features/raid/components/StandbyList/index";

export function LineUp(props: ILineUpProps) {
  const view = useLineUp(props);

  if (view === null) {
    return null;
  }

  return (
    <div className={view.gridClassName}>
      <div className='col-span-full min-w-0 border-b border-rule pb-5 min-[1000px]:sticky min-[1000px]:top-5 min-[1000px]:col-auto min-[1000px]:self-start min-[1000px]:border-b-0 min-[1000px]:pb-0'>
        <BossStrip items={view.stripItems} />
      </div>
      <div className='min-w-0'>
        <BossHeader {...view.header} />
        {view.changes !== null && <BossChanges changes={view.changes} />}
        {view.showParties ? (
          <>
            <LineUpParties
              parties={view.parties}
              players={view.players}
              bossIndex={view.bossIndex}
              edit={view.activeEdit}
              onProfile={view.onProfile}
              raidSize={view.raid.size}
            />
            <RaidBuffs buffs={view.buffs} players={view.players} />
          </>
        ) : (
          view.roleGroups.map((group) => (
            <RoleGroup
              key={group.label}
              {...group}
              edit={view.activeEdit}
              onProfile={view.onProfile}
            />
          ))
        )}
        <SittingOut
          players={view.sitting}
          isGroupsView={view.isGroupsView}
          edit={view.activeEdit}
          onProfile={view.onProfile}
        />
        <StandbyList
          players={view.standby}
          edit={view.activeEdit}
          onProfile={view.onProfile}
        />
        {view.howText !== null && (
          <p className='mt-[18px] mb-0 text-[13px] text-dim'>{view.howText}</p>
        )}
        {view.showEditBar && (
          <LineUpEditBar
            edit={view.edit}
            players={view.players}
            drag={view.isGroupsView}
          />
        )}
        <GearList
          raidId={view.raid.id}
          below={view.belowBar}
          onRemove={view.onRemove}
        />
        <EntryList waiting={view.entryWaiting} />
        <RemovedList raidId={view.raid.id} removed={view.removed} />
      </div>
      {view.assigning !== null && (
        <AssignPlayerDialog
          raidId={view.raid.id}
          bossIndex={view.bossIndex}
          bossName={view.bossName}
          place={view.assigning}
          onClose={view.onCloseAssigning}
        />
      )}
      {view.removing !== null && (
        <RemovePlayerDialog
          raid={view.raid}
          player={view.removing}
          onClose={view.onCloseRemoving}
        />
      )}
    </div>
  );
}

export default LineUp;
