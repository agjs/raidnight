import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { REACH_KEYS } from "@/lib/reach/Reach.constants";
import type { IMyReach, IUnreachable } from "@/lib/reach/Reach.types";

/** Whether the bot can message the signed-in player. Asked only once someone is signed in. */
export const useMyReach = (enabled: boolean) =>
  useQuery({
    queryKey: REACH_KEYS.mine(),
    queryFn: (): Promise<IMyReach> => unwrap(apiClient.GET("/api/me/reach")),
    enabled,
    retry: false
  });

/** Leaders only: the players of the raid's community the bot cannot message. */
export const useUnreachable = (raidId: string, enabled: boolean) =>
  useQuery({
    queryKey: REACH_KEYS.unreachable(raidId),
    queryFn: async (): Promise<IUnreachable> => {
      const waiting = await unwrap(
        apiClient.GET("/api/lead/raids/{id}/unanswered", {
          params: { path: { id: raidId } }
        })
      );

      return { names: waiting.unreachable, players: waiting.players };
    },
    enabled
  });
