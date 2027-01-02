import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import type { ICharacter } from "@/lib/character/Character.types";
import { toCharacterBody } from "@/lib/character/Character.utils";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

/** Saves the character played here; with `asNew` it adds another character and plays it here. */
export function useSaveCharacterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([character, asNew = false]: [
      character: ICharacter,
      asNew?: boolean
    ]) => {
      await apiClient.PUT("/api/me/character", {
        body: toCharacterBody(character, asNew)
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

/** Reads the viewer's gear from the game again: their profile and every raid's loot suggestions use it. */
export function useUpdateGearMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => unwrap(apiClient.POST("/api/gear/check")),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
