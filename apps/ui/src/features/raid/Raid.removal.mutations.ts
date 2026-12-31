import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

/** A leader takes a player out of a raid. The reason is told to the player; an empty one is not sent. */
export function useRemoveFromRaidMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, characterId, reason]: [
      raidId: string,
      characterId: string,
      reason: string
    ]) =>
      unwrap(
        apiClient.POST("/api/lead/raids/{id}/players/{characterId}/remove", {
          params: { path: { id: raidId, characterId } },
          body: reason === "" ? {} : { reason }
        })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

/** A leader adds a removed player back: signed up again, with what they had reserved. */
export function useAddBackToRaidMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, characterId]: [
      raidId: string,
      characterId: string
    ]) =>
      unwrap(
        apiClient.POST("/api/lead/raids/{id}/players/{characterId}/add-back", {
          params: { path: { id: raidId, characterId } }
        })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
