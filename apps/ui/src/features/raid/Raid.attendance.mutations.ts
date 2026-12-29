import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

import { toAddonReportView } from "@/features/raid/Raid.utils";

export function useSendAddonReportMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, text, save]: [
      raidId: string,
      text: string,
      save: boolean
    ]) =>
      toAddonReportView(
        await unwrap(
          apiClient.POST("/api/lead/raids/{id}/addon-report", {
            params: { path: { id: raidId } },
            body: { text, save }
          })
        )
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useSetAttendanceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, answer, tentative = false]: [
      raidId: string,
      answer: "in" | "out",
      tentative?: boolean
    ]) => {
      await apiClient.POST("/api/raids/{id}/standing", {
        params: { path: { id: raidId } },
        body: { answer, tentative }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
