import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";

import { LEAD_KEYS } from "@/features/lead/Lead.constants";
import { toStartTimes } from "@/features/lead/Lead.startTimes.utils";
import type {
  ICancelledRaid,
  IReadiness,
  IStartTimes
} from "@/features/lead/Lead.types";
import { raidInfoFromCatalog } from "@/features/lead/Lead.utils";

export const useStartTimes = (raidId: string) =>
  useQuery({
    queryKey: LEAD_KEYS.startTimes(raidId),
    queryFn: async (): Promise<IStartTimes> => {
      const params = { path: { id: raidId } };
      const [catalog, detail, times, calendar, unanswered] = await Promise.all([
        unwrap(apiClient.GET("/api/catalog")),
        unwrap(apiClient.GET("/api/raids/{id}", { params })),
        unwrap(apiClient.GET("/api/lead/raids/{id}/times", { params })),
        unwrap(apiClient.GET("/api/calendar")),
        unwrap(apiClient.GET("/api/lead/raids/{id}/unanswered", { params }))
      ]);

      return toStartTimes(
        raidInfoFromCatalog(detail.raid, catalog.raids),
        detail.raid,
        times,
        calendar,
        unanswered
      );
    }
  });

export const useReadiness = (raidId: string) =>
  useQuery({
    queryKey: LEAD_KEYS.readiness(raidId),
    queryFn: (): Promise<IReadiness> =>
      unwrap(
        apiClient.GET("/api/lead/raids/{id}/readiness", {
          params: { path: { id: raidId } }
        })
      )
  });

/** Leader of that raid, or admin: how many players a cancellation tells. Fetched when the confirm opens. */
export const useCancelPreview = (raidId: string, enabled: boolean) =>
  useQuery({
    queryKey: LEAD_KEYS.cancelPreview(raidId),
    queryFn: (): Promise<{ told: number }> =>
      unwrap(
        apiClient.GET("/api/lead/raids/{id}/cancel-preview", {
          params: { path: { id: raidId } }
        })
      ),
    enabled,
    staleTime: 0
  });

/** Leader: cancelled raids of the next 14 days that a restore can bring back. */
export const useCancelledRaids = () =>
  useQuery({
    queryKey: LEAD_KEYS.cancelledRaids(),
    queryFn: (): Promise<ICancelledRaid[]> =>
      unwrap(apiClient.GET("/api/lead/cancelled"))
  });
