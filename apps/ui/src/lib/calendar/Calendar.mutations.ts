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
