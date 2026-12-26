import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { loadCatalog } from "@/lib/catalog/Catalog.load";
import { apiClient } from "@/lib/http/apiClient";
import { SHARED_KEYS } from "@/lib/queries/Shared.constants";
import { loadRaid } from "@/lib/raid/Raid.load";
import { toRaidPlan } from "@/lib/raid/Raid.plan.utils";
import type { IBossRequest, IRaidPlan, IRaidRef } from "@/lib/raid/Raid.types";
import { toBossRequests, toRaidRefs } from "@/lib/raid/Raid.utils";
import { nowMs } from "@/lib/time/now";

export const useRaidList = () =>
  useQuery({
    queryKey: SHARED_KEYS.raidList(),
    queryFn: async (): Promise<IRaidRef[]> => {
      const [rows, catalog] = await Promise.all([
        unwrap(apiClient.GET("/api/scheduled-raids")),
        loadCatalog()
      ]);

      return toRaidRefs(rows, catalog.raids, nowMs());
    }
  });

export const useRaidPlan = (raidId: string) =>
  useQuery({
    placeholderData: keepPreviousData,
    queryKey: SHARED_KEYS.raid(raidId),
    queryFn: async (): Promise<IRaidPlan> => {
      const { detail, info } = await loadRaid(raidId);

      return toRaidPlan(detail, info);
    }
  });

export const useBossRequests = (raidId: string) =>
  useQuery({
    placeholderData: keepPreviousData,
    queryKey: SHARED_KEYS.requests(raidId),
    queryFn: async (): Promise<IBossRequest[]> =>
      toBossRequests(
        raidId,
        await unwrap(
          apiClient.GET("/api/raids/{id}/requests", {
            params: { path: { id: raidId } }
          })
        )
      )
  });
