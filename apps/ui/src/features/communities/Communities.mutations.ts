import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

import type {
  IApplicationBody,
  IRecruitingSaveBody
} from "@/features/communities/Communities.types";
import { toCreatedCommunity } from "@/features/communities/Communities.utils";

export function useApplyMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([slug, body]: [
      slug: string,
      body: IApplicationBody
    ]) => {
      await apiClient.POST("/api/communities/{slug}/requests", {
        params: { path: { slug } },
        body
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useSaveRecruitingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([body]: [body: IRecruitingSaveBody]) =>
      unwrap(apiClient.PUT("/api/lead/recruiting", { body })),
    onSuccess: () => queryClient.invalidateQueries()
  });
}

export function useReviewCommunityMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([id, approve]: [id: string, approve: boolean]) => {
      await apiClient.POST("/api/platform/review/{id}", {
        params: { path: { id } },
        body: { approve }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useCreateCommunityMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([name]: [name: string]) =>
      toCreatedCommunity(
        await unwrap(apiClient.POST("/api/communities", { body: { name } }))
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
