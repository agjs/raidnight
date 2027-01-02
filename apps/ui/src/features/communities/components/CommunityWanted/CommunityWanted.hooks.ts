import { useMemo } from "react";

import type { IWanted } from "@/features/communities/Communities.types";
import { wantedViewOf } from "@/features/communities/components/CommunityWanted/CommunityWanted.utils";

export function useCommunityWanted(recruiting: IWanted[]) {
  return useMemo(() => wantedViewOf(recruiting), [recruiting]);
}
