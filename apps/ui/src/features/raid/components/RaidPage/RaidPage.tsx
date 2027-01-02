/*
 * The raid screen: header with the raid's status, the Line-up and Loot and reserves tabs, and the Record of a
 * night that is over. /raid/:raidId (line-up), /raid/:raidId/loot and /raid/:raidId/record. The arrows step through every raid, past ones included, in date
 * order. A raid that has started stays the raid until it is ended; after that its page is the record of the night.
 */
import { EntryNotice } from "@/features/raid/components/EntryNotice/index";
import { HoldsNotice } from "@/features/raid/components/HoldsNotice/index";
import { RaidAttendance } from "@/features/raid/components/RaidAttendance/index";
import { RaidColumns } from "@/features/raid/components/RaidColumns/index";
import { RaidHeader } from "@/features/raid/components/RaidHeader/index";
import { COPY } from "@/features/raid/components/RaidPage/RaidPage.constants";
import { useRaidPage } from "@/features/raid/components/RaidPage/RaidPage.hooks";
import type { IRaidPageProps } from "@/features/raid/components/RaidPage/RaidPage.types";
import { RaidPageDialogs } from "@/features/raid/components/RaidPageDialogs/index";
import { RaidRecord } from "@/features/raid/components/RaidRecord/index";
import { RaidSeals } from "@/features/raid/components/RaidSeals/index";
import { RaidTabs } from "@/features/raid/components/RaidTabs/index";
import { RaidTools } from "@/features/raid/components/RaidTools/index";
import { RequestsToAnswer } from "@/features/raid/components/RequestsToAnswer/index";
import { TeamSwitch } from "@/features/raid/components/TeamSwitch/index";
import { TeamsBoard } from "@/features/raid/components/TeamsBoard/index";

export function RaidPage({ runDrawer }: IRaidPageProps) {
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
        isBoth={tab === "teams"}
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
      {/* above the tabs, on every tab: a quest chain has to be seen in time to do it */}
      {!view.played && (
        <EntryNotice
          raidId={view.raidId}
          requires={plan.raid.requires}
          guideUrl={plan.raid.guideUrl}
          entry={plan.entry ?? null}
        />
      )}
      {view.hasRequestsToAnswer && (
        <RequestsToAnswer requests={view.requests} plan={plan} />
      )}
      {view.teams !== null && (
        <TeamSwitch
          teams={view.teams}
          isBoth={tab === "teams"}
          keepsLoot={tab === "loot"}
        />
      )}
      {tab === "teams" && <TeamsBoard raidId={view.raidId} />}
      {tab !== "teams" && (
        <>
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
                onRun={view.onRun}
                onOpenAddon={view.can.attendance ? view.onOpenAddon : null}
                onCopyLink={view.onCopyLink}
                onCall={view.onCall}
                onSplit={view.onSplit}
                onContinue={view.onContinue}
                onEnd={view.onEnd}
              />
            )}
          </div>
          {/* the heading says only the raid and its time: what is open in the line-up is one quiet line above it */}
          {tab !== "loot" && (
            <RaidSeals
              plan={plan}
              characterName={view.character.firstName}
              played={view.played}
              live={view.live}
              standing={view.standing}
            />
          )}
          {/* on the loot tab the held items sit with the loot list, below the choice of what to show */}
          {view.hasHoldsNotice && (
            <HoldsNotice holds={plan.holds} loot={view.loot} />
          )}
          {/* one frame for both tabs: the tab's own two columns on the left, the same panel on the right */}
          {view.attendanceRaid && (
            <RaidAttendance raid={view.attendanceRaid} raidId={view.raidId} />
          )}
          {tab === "record" && (
            <RaidRecord raidId={view.raidId} loot={view.loot} />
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
        </>
      )}
      {view.isRunOpen && runDrawer?.(view.onCloseRun)}
      <RaidPageDialogs
        raid={plan.raid}
        plan={plan}
        isSplitOpen={view.isSplitOpen}
        onCloseSplit={view.onCloseSplit}
        played={view.played}
        isCantOpen={view.isCantOpen}
        onCloseCant={view.onCloseCant}
        isEndOpen={view.isEndOpen}
        onCloseEnd={view.onCloseEnd}
        live={view.live}
        isCallOpen={view.isCallOpen}
        onCloseCall={view.onCloseCall}
        isContinueOpen={view.isContinueOpen}
        onCloseContinue={view.onCloseContinue}
        isAddonOpen={view.isAddonOpen}
        onCloseAddon={view.onCloseAddon}
        onReportSaved={view.onOpenRecord}
      />
    </>
  );
}

export default RaidPage;
