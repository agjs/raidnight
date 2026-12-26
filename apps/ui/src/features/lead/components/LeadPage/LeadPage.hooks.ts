import { useParams, useSearchParams } from "react-router-dom";

import { usePlayers } from "@/lib/community/Community.queries";
import { useSession } from "@/lib/session/Session.queries";

import {
  COPY,
  SECTION_HEADINGS
} from "@/features/lead/components/LeadPage/LeadPage.constants";
import type { ILeadPageView } from "@/features/lead/components/LeadPage/LeadPage.types";
import {
  describeSectionLine,
  redirectTarget,
  resolveSection
} from "@/features/lead/components/LeadPage/LeadPage.utils";

export function useLeadPage(): ILeadPageView {
  const { section } = useParams();
  const [params] = useSearchParams();
  const { data: session } = useSession();
  const { data: players } = usePlayers();
  const current = resolveSection(section);
  const playerCount = players?.length ?? 0;

  return {
    isLoaded: session !== undefined,
    redirectTo: redirectTarget(section, params.get("raid")),
    communityName: session?.community?.name ?? COPY.fallbackCommunity,
    section: current,
    heading: SECTION_HEADINGS[current],
    headingLine: describeSectionLine(current, playerCount)
  };
}
