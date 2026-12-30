import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

export function usePlayCharacterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([characterId]: [characterId: string]) => {
      await apiClient.POST("/api/me/play", { body: { characterId } });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useSignOutMutation() {
  const queryClient = useQueryClient();

  return useMutation<unknown, Error, []>({
    mutationFn: async () => {
      await apiClient.POST("/api/auth/sign-out");
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useSetCraftSharingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([enabled]: [enabled: boolean]) =>
      unwrap(apiClient.PUT("/api/me/crafting", { body: { enabled } })),
    onSuccess: () => queryClient.invalidateQueries()
  });
}

export function useSetMessagesOffMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([off]: [off: boolean]) =>
      unwrap(apiClient.PUT("/api/me/messages", { body: { off } })),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
