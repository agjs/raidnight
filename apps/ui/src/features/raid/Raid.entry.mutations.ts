import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";

/** Reads the viewer's entry quests from the game again, then shows the raid as it now stands. */
export function useCheckEntryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([raidId]: [raidId: string]) =>
      unwrap(
        apiClient.POST("/api/raids/{id}/entry/check", {
          params: { path: { id: raidId } }
        })
      ),
    onSuccess: () => queryClient.invalidateQueries()
  });
}
