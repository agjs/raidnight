import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

export function useCancelRaidMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId]: [raidId: string]) => {
      const { told } = await unwrap(
        apiClient.POST("/api/lead/raids/{id}/cancel", {
          params: { path: { id: raidId } }
        })
      );

      return { told };
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useEndRaidMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId]: [raidId: string]) => {
      return unwrap(
        apiClient.POST("/api/lead/raids/{id}/end", {
          params: { path: { id: raidId } }
        })
      );
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useSettleLineupMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId]: [raidId: string]) => {
      return unwrap(
        apiClient.POST("/api/lead/raids/{id}/settle", {
          params: { path: { id: raidId } }
        })
      );
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useReopenLineupMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId]: [raidId: string]) => {
      return unwrap(
        apiClient.POST("/api/lead/raids/{id}/reopen", {
          params: { path: { id: raidId } }
        })
      );
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
