// The community's players, for everyone; leaders see each player's record, and the admin has the settings beside it. What each person sees follows their role (lib/permissions).
import { Navigate } from "react-router-dom";

import { Loading } from "@/components/core/Loading/index";
import { PageHero } from "@/components/core/PageHero/index";
import { Cap } from "@/components/ui/Cap/index";

import { Crafting } from "@/features/lead/components/Crafting/index";
import { useLeadPage } from "@/features/lead/components/LeadPage/LeadPage.hooks";
import type {
  ILeadPageViewProps,
  LeadSectionId
} from "@/features/lead/components/LeadPage/LeadPage.types";
import { Players } from "@/features/lead/components/Players/index";
import { Rules } from "@/features/lead/components/Rules/index";

function SectionBody({ section }: { section: LeadSectionId }) {
  if (section === "rules") {
    return <Rules />;
  }

  if (section === "crafting") {
    return <Crafting />;
  }

  return <Players />;
}

export function LeadPageView({ view }: ILeadPageViewProps) {
  if (!view.isLoaded) {
    return null;
  }

  if (view.redirectTo !== null) {
    return <Navigate to={view.redirectTo} replace />;
  }

  return (
    <>
      <PageHero art={view.heading.art}>
        <Cap gap='sm'>{view.communityName}</Cap>
        <h1>{view.heading.title}</h1>
        <p>{view.headingLine}</p>
      </PageHero>
      <div className='mb-9'>
        <SectionBody section={view.section} />
        <Loading />
      </div>
    </>
  );
}

export function LeadPage() {
  const view = useLeadPage();

  return <LeadPageView view={view} />;
}

export default LeadPage;
