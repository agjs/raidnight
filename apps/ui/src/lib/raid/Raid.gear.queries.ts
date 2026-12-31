import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { SHARED_KEYS } from "@/lib/queries/Shared.constants";
import type { IGearSteps } from "@/lib/raid/Raid.gear.types";

/** The steps a leader picks a raid's gear bar from, and the one their new raids start with. Leaders only. */
export const useGearSteps = () =>
  useQuery({
    queryKey: SHARED_KEYS.gearSteps(),
    queryFn: (): Promise<IGearSteps> =>
      unwrap(apiClient.GET("/api/lead/gear-steps"))
  });
