import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

export function useLeaveCommunityMutation() {
  const queryClient = useQueryClient();

  return useMutation<{ ok: true; droppedFrom: number }, Error, []>({
    mutationFn: () => unwrap(apiClient.POST("/api/me/leave")),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useSaveMyProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([input]: [
      input: {
        realName: string;
        about: string;
        cover?: string;
        /** Professions are left alone when omitted. */
        professions?: string[];
      }
    ]) => {
      await apiClient.PUT("/api/me/profile", { body: input });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
