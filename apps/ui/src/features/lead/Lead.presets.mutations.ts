import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import type { IMinimums, Weights } from "@/lib/raid/Raid.types";
import { forgetShared } from "@/lib/session/Session.record";

import {
  toPresetBody,
  toPrioritiesBody,
  toSavedPreset
} from "@/features/lead/Lead.priorities.utils";

export function useSetRaidPrioritiesMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, presetId, weights, minimums]: [
      raidId: string,
      presetId: string | null,
      weights: Weights,
      minimums: IMinimums
    ]) => {
      await apiClient.POST("/api/lead/raids/{id}/priorities", {
        params: { path: { id: raidId } },
        body: toPrioritiesBody(presetId, weights, minimums)
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useSetDefaultPresetMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([presetId]: [presetId: string]) => {
      await apiClient.POST("/api/lead/presets/{slug}/default", {
        params: { path: { slug: presetId } }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useDeletePresetMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([presetId]: [presetId: string]) => {
      await apiClient.DELETE("/api/lead/presets/{slug}", {
        params: { path: { slug: presetId } }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

export function useSavePresetMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([name, weights, minimums]: [
      name: string,
      weights: Weights,
      minimums: IMinimums
    ]) => {
      const { slug } = await unwrap(
        apiClient.POST("/api/lead/presets", {
          body: toPresetBody(name, weights, minimums)
        })
      );

      return toSavedPreset(slug, name, weights, minimums);
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
