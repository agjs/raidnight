import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toUsualTimesBody } from "@/lib/calendar/Calendar.utils";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";
import type { IUsualSlot } from "@/lib/time/Time.types";

/** Replaces the whole usual week in one go. */
export function useSetUsualSlotsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([slots]: [slots: IUsualSlot[]]) => {
      await apiClient.PUT("/api/me/usual-times", {
        body: toUsualTimesBody(slots)
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

/** Changes one day only: away (or free) for part of that date, whatever the usual week says. */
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
