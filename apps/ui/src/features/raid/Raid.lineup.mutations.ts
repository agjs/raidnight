import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

import type {
  ILineUpResult,
  ILineUpUndo,
  LineUpAction
} from "@/features/raid/Raid.types";

export function useLineUpChangeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, bossIndex, characterId, action, later]: [
      raidId: string,
      bossIndex: number,
      characterId: string,
      action: LineUpAction,
      later: boolean
    ]) => {
      const result: ILineUpResult = await unwrap(
        apiClient.POST("/api/lead/raids/{id}/lineup/change", {
          params: { path: { id: raidId } },
          body: {
            bossPosition: bossIndex + 1,
            characterId,
            action,
            later
          }
        })
      );

      return result;
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useLineUpUndoMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, undo]: [
      raidId: string,
      undo: ILineUpUndo[]
    ]) => {
      await apiClient.POST("/api/lead/raids/{id}/lineup/undo", {
        params: { path: { id: raidId } },
        body: { entries: undo }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useRequestBossMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, bossIndex]: [
      raidId: string,
      bossIndex: number
    ]) => {
      await apiClient.POST("/api/raids/{id}/requests", {
        params: { path: { id: raidId } },
        body: { bossPosition: bossIndex + 1 }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useDecideBossRequestMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([requestId, approve]: [
      requestId: string,
      approve: boolean
    ]) => {
      await apiClient.POST("/api/requests/{id}/decision", {
        params: { path: { id: requestId } },
        body: { approve }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
