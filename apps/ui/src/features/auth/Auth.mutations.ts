import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

export function useJoinByInviteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([code]: [code: string]) =>
      unwrap(
        apiClient.POST("/api/join/{code}", { params: { path: { code } } })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useDevSignInMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([userId]: [userId: string]) => {
      try {
        await apiClient.POST("/api/dev/sign-in", { body: { userId } });
      } catch {
        throw new Error("Development sign-in failed");
      }
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
