import { useMemo } from "react";

import type { ICommunityPageBody } from "@/features/communities/Communities.types";
import { rosterGroupsOf } from "@/features/communities/components/CommunityRoster/CommunityRoster.utils";

export function useRosterGroups(roster: ICommunityPageBody["roster"]) {
  return useMemo(() => rosterGroupsOf(roster), [roster]);
}
