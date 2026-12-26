import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

export function useSetHoldMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, itemId, playerId, reason]: [
      raidId: string,
      itemId: number,
      playerId: string,
      reason: string | null
    ]) => {
      await apiClient.POST("/api/lead/raids/{id}/holds", {
        params: { path: { id: raidId } },
        body: { itemId, characterId: playerId, reason }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useRemoveHoldMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, itemId]: [raidId: string, itemId: number]) => {
      await apiClient.DELETE("/api/lead/raids/{id}/holds/{itemId}", {
        params: { path: { id: raidId, itemId } }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
