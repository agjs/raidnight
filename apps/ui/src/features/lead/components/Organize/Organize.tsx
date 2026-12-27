/*
 * Organize: where a leader runs a raid from start to end. One raid at a time, in the order things happen:
 * when it is, who is coming, whether they are ready, and ending it. The Raid page is the overview everyone sees;
 * this is where a leader does things.
 *
 * The four steps and the raid tabs are child components, each in its own folder beside this one. Only the page is exported.
 */
import { Navigate } from "react-router-dom";

import { Loading } from "@/components/core/Loading/index";
import { PageHero } from "@/components/core/PageHero/index";
import { StartRaidButton } from "@/components/core/StartRaidButton/index";
import { Cap } from "@/components/ui/Cap/index";
import { Empty } from "@/components/ui/Empty/index";

import { CancelledRaids } from "@/features/lead/components/CancelledRaids/index";
import { ORGANIZE_COPY } from "@/features/lead/components/Organize/Organize.constants";
import { useOrganize } from "@/features/lead/components/Organize/Organize.hooks";
import type { IOrganizeViewProps } from "@/features/lead/components/Organize/Organize.types";
import { OrganizeRaidOne } from "@/features/lead/components/OrganizeRaidOne/index";
import { OrganizeRaidTabs } from "@/features/lead/components/OrganizeRaidTabs/index";

const RAID_BAR =
  "flex flex-wrap items-end justify-between gap-y-3 gap-x-6 mb-[22px] border-b border-rule";
const RAID_TOOLS = "flex flex-wrap gap-2 pb-2";

export function OrganizeView({ view }: IOrganizeViewProps) {
  if (view === null) {
    return null;
  }

  if (!view.canPlan) {
    return <Navigate to={ORGANIZE_COPY.calendarPath} replace />;
  }

  return (
    <>
      <PageHero art='hero-lead'>
        <Cap gap='sm'>{view.communityName}</Cap>
        <h1>{ORGANIZE_COPY.heading}</h1>
        <p>{ORGANIZE_COPY.intro}</p>
      </PageHero>
      <div className={RAID_BAR}>
        <OrganizeRaidTabs tabs={view.tabs} />
        <div className={RAID_TOOLS}>
          <StartRaidButton />
        </div>
      </div>
      {view.chosen === null ? (
        <Empty
          icon='raid'
          title={ORGANIZE_COPY.noRaidTitle}
          actions={<StartRaidButton />}
        >
          {ORGANIZE_COPY.noRaidBody}
        </Empty>
      ) : (
        <div>
          <OrganizeRaidOne key={view.chosen.raidId} raid={view.chosen} />
          <Loading />
        </div>
      )}
      <CancelledRaids />
    </>
  );
}

export function Organize() {
  const view = useOrganize();

  return <OrganizeView view={view} />;
}

export default Organize;
