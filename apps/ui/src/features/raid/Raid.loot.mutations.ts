import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

import { lockActionOf } from "@/features/raid/Raid.loot.utils";

export function useSetReserveLockMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, locked]: [
      raidId: string,
      locked: boolean | null
    ]) => {
      await apiClient.POST("/api/lead/raids/{id}/reserves-lock", {
        params: { path: { id: raidId } },
        body: { action: lockActionOf(locked) }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useRemindReservesMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId]: [raidId: string]) => {
      await apiClient.POST("/api/lead/raids/{id}/remind", {
        params: { path: { id: raidId } }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useSetReserveMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    // Act on the button the player pressed. A stale Undo must never add a pick.
    mutationFn: async ([raidId, itemId, action]: [
      raidId: string,
      itemId: number,
      action: "reserve" | "undo"
    ]) => {
      if (action === "undo") {
        await apiClient.DELETE("/api/raids/{id}/reserves/{itemId}", {
          params: { path: { id: raidId, itemId } }
        });
      } else {
        await apiClient.POST("/api/raids/{id}/reserves", {
          params: { path: { id: raidId } },
          body: { itemId }
        });
      }
    },
    onSettled: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useMarkSaleSoldMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, saleId]: [raidId: string, saleId: string]) => {
      await apiClient.POST("/api/lead/raids/{id}/sales/{saleId}/sold", {
        params: { path: { id: raidId, saleId } }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
