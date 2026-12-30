/**
 * The panel on the right of the raid page: your reserves, boss requests, your actions, and a leader's tools.
 * The raid page renders it once, beside whichever tab is open, so it is the same panel in the same place on both.
 */
import { cn } from "@/lib/classnames/cn";

import { Cap } from "@/components/ui/Cap/index";

import { PicksPanel } from "@/features/raid/components/PicksPanel/index";
import { COPY } from "@/features/raid/components/RaidSide/RaidSide.constants";
import { useRaidSide } from "@/features/raid/components/RaidSide/RaidSide.hooks";
import type { IRaidSideProps } from "@/features/raid/components/RaidSide/RaidSide.types";
import { RaidSideMenuRow } from "@/features/raid/components/RaidSideMenuRow/index";
import { RaidSideRequests } from "@/features/raid/components/RaidSideRequests/index";
import { RequestBossDialog } from "@/features/raid/components/RequestBossDialog/index";
import { WhyPlanDialog } from "@/features/raid/components/WhyPlanDialog/index";

export function RaidSide(props: IRaidSideProps) {
  const { plan, isLeader, canChange, reserves, loot, onPickFromLoot } = props;
  const view = useRaidSide(props);

  return (
    <aside className='flex flex-col gap-0'>
      <PicksPanel
        plan={plan}
        loot={loot}
        reserves={reserves}
        isLeader={isLeader}
        inLootTab={view.isLootTab}
        leaderTools={view.isLootTab && !props.ended}
        onPickFromLoot={onPickFromLoot}
        youExtra={
          <div className={cn(view.isLootTab && "max-[999px]:hidden")}>
            {view.isOwnRequestsShown && (
              <RaidSideRequests requests={view.openRequests} plan={plan} />
            )}
            {view.isLineUpMenuShown && (
              <nav
                className='border-t border-hairline pt-[22px] pb-2.5 first:border-t-0 first:pt-0'
                aria-label={COPY.lineUp}
              >
                <Cap as='h3' gap='xs'>
                  {COPY.lineUp}
                </Cap>
                {canChange && (
                  <RaidSideMenuRow
                    label={COPY.requestBoss}
                    hint={COPY.requestBossHint}
                    onClick={view.onRequestBoss}
                  />
                )}
                <RaidSideMenuRow
                  label={COPY.why}
                  hint={COPY.whyHint}
                  onClick={view.onAskWhy}
                />
              </nav>
            )}
          </div>
        }
        leaderExtra={null}
      />
      {view.dialog === "request" && (
        <RequestBossDialog plan={plan} onClose={view.onCloseDialog} />
      )}
      {view.dialog === "why" && (
        <WhyPlanDialog
          plan={plan}
          priorities={view.priorities}
          onClose={view.onCloseDialog}
        />
      )}
    </aside>
  );
}

export default RaidSide;
