import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

export function useAddDayChangeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([date, from, until, available]: [
      date: string,
      from: number,
      until: number,
      available: boolean
    ]) => {
      await apiClient.POST("/api/me/overrides", {
        body: { date, from, until, available }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useRemoveDayChangeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([id]: [id: string]) => {
      await apiClient.DELETE("/api/me/overrides/{id}", {
        params: { path: { id } }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
