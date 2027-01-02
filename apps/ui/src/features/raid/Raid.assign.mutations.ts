import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

import type { LineUpGroup } from "@/features/raid/Raid.types";

/** A leader signs a member up for the raid on their behalf and puts them in a place. The player is told. */
export function useAssignToRaidMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, characterId, bossIndex, place]: [
      raidId: string,
      characterId: string,
      bossIndex: number,
      place: {
        group?: LineUpGroup | undefined;
        party?: number | undefined;
        tentative?: boolean | undefined;
      }
    ]) =>
      unwrap(
        apiClient.POST("/api/lead/raids/{id}/players/{characterId}/assign", {
          params: { path: { id: raidId, characterId } },
          body: {
            bossPosition: bossIndex + 1,
            ...(place.group === undefined ? {} : { group: place.group }),
            ...(place.party === undefined ? {} : { party: place.party }),
            ...(place.tentative === true ? { tentative: true } : {})
          }
        })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

/** A leader puts a signed-up player on standby for the raid, or brings them back into its line-up. */
export function useSetStandbyMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, characterId, standby]: [
      raidId: string,
      characterId: string,
      standby: boolean
    ]) =>
      unwrap(
        apiClient.POST("/api/lead/raids/{id}/players/{characterId}/standby", {
          params: { path: { id: raidId, characterId } },
          body: { standby }
        })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

/** A leader marks a signed-up player as tentative, or as sure again. */
export function useSetTentativeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, characterId, tentative]: [
      raidId: string,
      characterId: string,
      tentative: boolean
    ]) =>
      unwrap(
        apiClient.POST("/api/lead/raids/{id}/players/{characterId}/tentative", {
          params: { path: { id: raidId, characterId } },
          body: { tentative }
        })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
