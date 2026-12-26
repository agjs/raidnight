import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import type { IInviteLink, StaffRole } from "@/lib/community/Community.types";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

import type { InviteExpiry } from "@/features/lead/Lead.types";

export function useAnswerJoinRequestMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([id, accept]: [id: string, accept: boolean]) => {
      await apiClient.POST("/api/admin/join-requests/{id}", {
        params: { path: { id } },
        body: { accept }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useRestoreMemberMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([userId]: [userId: string]) => {
      await apiClient.POST("/api/admin/users/{userId}/restore", {
        params: { path: { userId } }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useSetUserRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([userId, role]: [userId: string, role: StaffRole]) => {
      await apiClient.POST("/api/admin/users/{userId}/role", {
        params: { path: { userId } },
        body: { role }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useReplaceInviteLinkMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([expiry]: [expiry: InviteExpiry]): Promise<IInviteLink> => {
      return unwrap(
        apiClient.POST("/api/admin/invite/replace", { body: { expiry } })
      );
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
