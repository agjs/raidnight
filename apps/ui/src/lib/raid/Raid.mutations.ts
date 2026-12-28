import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

/** Leader: starts a raid of the catalog; with a start (epoch ms) it is confirmed at once. */
export function useStartRaidMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([raidKey, lengthHours, startsAt]: [
      raidKey: string,
      lengthHours: number | null,
      startsAt?: number | null
    ]) =>
      unwrap(
        apiClient.POST("/api/lead/raids", {
          body: { raidKey, lengthHours, startsAt: startsAt ?? null }
        })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

/** A leader ends a raid that has started: it becomes the record, and its players are asked whether they came. */
export function useEndRaidMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([raidId]: [raidId: string]) =>
      unwrap(
        apiClient.POST("/api/lead/raids/{id}/end", {
          params: { path: { id: raidId } }
        })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
