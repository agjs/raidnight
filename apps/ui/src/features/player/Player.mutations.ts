import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { ROLE_TO_SERVER } from "@/lib/community/Community.roles";
import type { CommunityRole } from "@/lib/community/Community.types";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

export function useSetMemberRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([memberId, role]: [
      memberId: string,
      role: CommunityRole
    ]) => {
      const rows = await unwrap(apiClient.GET("/api/lead/players"));
      const row = rows.find((p) => p.characterId === memberId);

      if (!row) {
        throw new Error("no such player");
      }

      await apiClient.POST("/api/admin/users/{userId}/role", {
        params: { path: { userId: row.userId } },
        body: { role: ROLE_TO_SERVER[role] }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useSetMemberPinnedMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([memberId, pin]: [
      memberId: string,
      pin: "in" | "out" | null
    ]) => {
      await apiClient.POST("/api/lead/players/{characterId}/pin", {
        params: { path: { characterId: memberId } },
        body: { pin }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useRemoveUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([userId]: [userId: string]) =>
      unwrap(
        apiClient.POST("/api/admin/users/{userId}/remove", {
          params: { path: { userId } }
        })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
