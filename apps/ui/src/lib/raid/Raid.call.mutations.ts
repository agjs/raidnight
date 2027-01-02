import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

/** A leader asks the players who can fill a raid's open places, on Discord. */
export function useCallPlayersMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([raidId]: [raidId: string]) =>
      unwrap(
        apiClient.POST("/api/lead/raids/{id}/call", {
          params: { path: { id: raidId } }
        })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
