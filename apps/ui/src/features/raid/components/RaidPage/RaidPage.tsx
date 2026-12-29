/*
 * The raid screen: header with the raid's status, the Line-up and Loot and reserves tabs, and the Record of a
 * night that is over. /raid/:raidId (line-up), /raid/:raidId/loot and /raid/:raidId/record. The arrows step through every raid, past ones included, in date
 * order. A raid that has started stays the raid until it is ended; after that its page is the record of the night.
 */
import { UnreachableLine } from "@/components/core/UnreachableLine/index";

import { HoldsNotice } from "@/features/raid/components/HoldsNotice/index";
import { RaidAttendance } from "@/features/raid/components/RaidAttendance/index";
import { RaidColumns } from "@/features/raid/components/RaidColumns/index";
import { RaidHeader } from "@/features/raid/components/RaidHeader/index";
import { COPY } from "@/features/raid/components/RaidPage/RaidPage.constants";
import { useRaidPage } from "@/features/raid/components/RaidPage/RaidPage.hooks";
import { RaidPageDialogs } from "@/features/raid/components/RaidPageDialogs/index";
import { RaidRecord } from "@/features/raid/components/RaidRecord/index";
import { RaidTabs } from "@/features/raid/components/RaidTabs/index";
import { RaidTools } from "@/features/raid/components/RaidTools/index";
import { RaidWeek } from "@/features/raid/components/RaidWeek/index";
import { RequestsToAnswer } from "@/features/raid/components/RequestsToAnswer/index";

export function RaidPage() {
  const view = useRaidPage();

  if (view === null) {
    return null;
  }

  const { plan, tab } = view;

  return (
    <>
      <RaidHeader
        raidId={view.raidId}
        plan={plan}
        characterName={view.character.firstName}
        played={view.played}
        live={view.live}
        standing={view.standing}
        hasStepper={view.hasStepper}
        hasPrevious={view.hasPrevious}
        hasNext={view.hasNext}
        onPrevious={view.onPrevious}
        onNext={view.onNext}
        isAnswerPending={view.isAnswerPending}
        onCantMakeIt={view.onOpenCant}
        onAnswerIn={view.onAnswerIn}
        onAnswerOut={view.onAnswerOut}
      />
      {/* for the raid's leaders, until it starts: who the bot cannot tell about it */}
      {view.reach !== undefined && (
        <div className='mb-4 empty:hidden'>
          <UnreachableLine reach={view.reach} />
        </div>
      )}
      {view.hasRequestsToAnswer && (
        <RequestsToAnswer requests={view.requests} plan={plan} />
      )}
      <div className='mb-[22px] flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-rule'>
        <RaidTabs
          label={COPY.sections}
          tab={tab}
          picks={view.reserves.picks.length}
          limit={view.reserves.limit}
          hasRecord={view.hasRecord}
          hasAttendance={view.can.attendance && view.played}
          onSelect={view.onSelectTab}
        />
        {view.hasTools && (
          <RaidTools
            raidId={view.raidId}
            canOrganize={view.can.plan}
            onOpenAddon={view.can.attendance ? view.onOpenAddon : null}
            onCopyLink={view.onCopyLink}
            onGear={view.onGear}
            onEnd={view.onEnd}
          />
        )}
      </div>
      {/* on the loot tab the held items sit with the loot list, below the choice of what to show */}
      {view.hasHoldsNotice && (
        <HoldsNotice holds={plan.holds} loot={view.loot} />
      )}
      {/* one frame for both tabs: the tab's own two columns on the left, the same panel on the right */}
      {view.attendanceRaid && (
        <RaidAttendance raid={view.attendanceRaid} raidId={view.raidId} />
      )}
      {tab === "record" && <RaidRecord raidId={view.raidId} loot={view.loot} />}
      {tab === "week" && (
        <RaidWeek
          inRaid
          focusDate={
            plan.raid.status === "confirmed" ? plan.raid.date : undefined
          }
        />
      )}
      <RaidColumns
        tab={tab}
        plan={plan}
        loot={view.loot}
        character={view.character}
        reserves={view.reserves}
        canHold={view.canHold}
        ended={view.played}
        opensOnReserves={view.opensOnReserves}
        pickRequests={view.pickRequests}
        editRole={view.editRole}
        requests={view.requests}
        isLeader={view.isLeader}
        onPickFromLoot={view.onPickFromLoot}
      />
      <RaidPageDialogs
        raid={plan.raid}
        played={view.played}
        isCantOpen={view.isCantOpen}
        onCloseCant={view.onCloseCant}
        isEndOpen={view.isEndOpen}
        onCloseEnd={view.onCloseEnd}
        isAddonOpen={view.isAddonOpen}
        onCloseAddon={view.onCloseAddon}
        onReportSaved={view.onOpenRecord}
        isGearOpen={view.isGearOpen}
        onCloseGear={view.onCloseGear}
        gearScore={plan.gear?.bar?.score ?? null}
      />
    </>
  );
}

export default RaidPage;
