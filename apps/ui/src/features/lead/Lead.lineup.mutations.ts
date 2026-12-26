import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

export function useNudgeUnansweredMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId]: [raidId: string]) => {
      const { queued } = await unwrap(
        apiClient.POST("/api/lead/raids/{id}/nudge", {
          params: { path: { id: raidId } }
        })
      );

      return queued;
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useProceedShortMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([raidId]: [raidId: string]) => {
      return unwrap(
        apiClient.POST("/api/lead/raids/{id}/proceed-short", {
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

export function useConfirmStartTimeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, candidateId]: [
      raidId: string,
      candidateId: string
    ]) => {
      await apiClient.POST("/api/lead/raids/{id}/confirm", {
        params: { path: { id: raidId } },
        body: { startsAt: Number(candidateId) }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useRestoreRaidMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([raidId]: [raidId: string]) => {
      return unwrap(
        apiClient.POST("/api/lead/raids/{id}/restore", {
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
