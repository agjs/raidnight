import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";

import { COMMUNITIES_KEYS } from "@/features/communities/Communities.constants";
import type { IRecruitingBody } from "@/features/communities/Communities.types";

/** Who the community looks for, for its leaders. */
export const useRecruiting = () =>
  useQuery({
    queryKey: COMMUNITIES_KEYS.recruiting(),
    queryFn: (): Promise<IRecruitingBody> =>
      unwrap(apiClient.GET("/api/lead/recruiting"))
  });
