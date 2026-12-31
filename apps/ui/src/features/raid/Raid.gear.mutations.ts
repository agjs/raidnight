import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

/** A leader lets one player in to a raid despite its gear bar: they are signed up and told. */
export function useLetInMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, characterId]: [
      raidId: string,
      characterId: string
    ]) =>
      unwrap(
        apiClient.POST("/api/lead/raids/{id}/players/{characterId}/let-in", {
          params: { path: { id: raidId, characterId } }
        })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

/*
 * A player under a raid's gear bar asks to join: their yes, which the bar turns away and the leaders then see.
 * Either way the raid is read again, so the page shows where the player stands now.
 */
export function useAskToJoinMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId]: [raidId: string]) => {
      await apiClient.POST("/api/raids/{id}/standing", {
        params: { path: { id: raidId } },
        body: { answer: "in" }
      });
    },
    onSettled: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

/** The raid's loot suggestions and the player's profile both use the same equipment snapshot. */
export function useCheckGearMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([raidId]: [raidId: string]) =>
      unwrap(
        apiClient.POST("/api/raids/{id}/gear/check", {
          params: { path: { id: raidId } }
        })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
