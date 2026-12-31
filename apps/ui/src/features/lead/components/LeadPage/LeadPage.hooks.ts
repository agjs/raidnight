import { useParams, useSearchParams } from "react-router-dom";

import { useSession } from "@/lib/session/Session.queries";

import {
  COPY,
  SECTION_HEADINGS
} from "@/features/lead/components/LeadPage/LeadPage.constants";
import type { ILeadPageView } from "@/features/lead/components/LeadPage/LeadPage.types";
import {
  redirectTarget,
  resolveSection
} from "@/features/lead/components/LeadPage/LeadPage.utils";

export function useLeadPage(): ILeadPageView {
  const { section } = useParams();
  const [params] = useSearchParams();
  const { data: session } = useSession();
  const current = resolveSection(section);

  return {
    isLoaded: session !== undefined,
    redirectTo: redirectTarget(section, params.get("raid")),
    communityName: session?.community?.name ?? COPY.fallbackCommunity,
    section: current,
    heading: SECTION_HEADINGS[current]
  };
}
