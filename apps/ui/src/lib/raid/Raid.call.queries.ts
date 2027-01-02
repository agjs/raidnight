import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { SHARED_KEYS } from "@/lib/queries/Shared.constants";

/** What a raid is missing, and how many players would hear of it. */
export const usePlayerCall = (raidId: string) =>
  useQuery({
    queryKey: SHARED_KEYS.call(raidId),
    queryFn: () =>
      unwrap(
        apiClient.GET("/api/lead/raids/{id}/call", {
          params: { path: { id: raidId } }
        })
      )
  });
