import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

import type { InvitationProof } from "@/features/auth/Auth.types";

function joinBy(proof: InvitationProof) {
  if ("code" in proof) {
    return apiClient.POST("/api/join/{code}", {
      params: { path: { code: proof.code } }
    });
  }

  return apiClient.POST("/api/raids/{id}/join", {
    params: { path: { id: proof.raidId } },
    body: { slug: proof.slug ?? undefined }
  });
}

/** Joins the community an invitation is for: by its invite code, or by the link of one of its open raids. */
export function useJoinByInviteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([proof]: [proof: InvitationProof]) => unwrap(joinBy(proof)),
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
