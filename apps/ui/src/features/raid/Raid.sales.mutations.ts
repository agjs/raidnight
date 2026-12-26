import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

export function useVoteSaleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([saleId, yes]: [saleId: string, yes: boolean]) => {
      await apiClient.POST("/api/sales/{saleId}/vote", {
        params: { path: { saleId } },
        body: { yes }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useBuySaleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([saleId]: [saleId: string]) => {
      await apiClient.POST("/api/sales/{saleId}/buy", {
        params: { path: { saleId } }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useWithdrawSaleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, saleId, what]: [
      raidId: string,
      saleId: string,
      what: "sale" | "buyer"
    ]) => {
      if (what === "buyer") {
        await apiClient.DELETE("/api/lead/raids/{id}/sales/{saleId}/buyer", {
          params: { path: { id: raidId, saleId } }
        });
      } else {
        await apiClient.DELETE("/api/lead/raids/{id}/sales/{saleId}", {
          params: { path: { id: raidId, saleId } }
        });
      }
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useProposeSaleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, itemId, price, note]: [
      raidId: string,
      itemId: number,
      price: number,
      note: string | null
    ]) => {
      await apiClient.POST("/api/lead/raids/{id}/sales", {
        params: { path: { id: raidId } },
        body: { itemId, price, note }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
