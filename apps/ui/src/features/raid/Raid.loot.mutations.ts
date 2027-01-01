import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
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

export function useToggleReserveMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    // `again` puts one more reserve on an item already picked, in a raid that allows a double reserve
    mutationFn: async ([raidId, itemId, again]: [
      raidId: string,
      itemId: number,
      again?: boolean
    ]) => {
      const { picks } = await unwrap(
        apiClient.GET("/api/raids/{id}/reserves", {
          params: { path: { id: raidId } }
        })
      );

      if (picks.includes(itemId) && again !== true) {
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
    onSuccess: () => {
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
