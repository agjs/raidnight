import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { BLANK_CHARACTER } from "@/lib/character/Character.defaults";
import { toCharacter } from "@/lib/character/Character.utils";
import { apiClient } from "@/lib/http/apiClient";

import { YOU_KEYS } from "@/features/you/You.constants";
import { toMyPage, toWhyAnswer } from "@/features/you/You.page.utils";
import type { IMyPage, IWhyAnswer } from "@/features/you/You.types";

export const useDecisionWhy = (decisionId: string, enabled: boolean) =>
  useQuery({
    queryKey: YOU_KEYS.why(decisionId),
    queryFn: async (): Promise<IWhyAnswer> =>
      toWhyAnswer(
        await unwrap(
          apiClient.GET("/api/me/decisions/{id}/why", {
            params: { path: { id: decisionId } }
          })
        )
      ),
    enabled
  });

export const useCraftSharing = () =>
  useQuery({
    queryKey: YOU_KEYS.craftSharing(),
    queryFn: () => unwrap(apiClient.GET("/api/me/crafting"))
  });

export const useMyPage = () =>
  useQuery({
    queryKey: YOU_KEYS.me(),
    queryFn: async (): Promise<IMyPage> => {
      const [page, ranged, messages] = await Promise.all([
        unwrap(apiClient.GET("/api/me/page")),
        unwrap(apiClient.GET("/api/gear/ranged-average")),
        unwrap(apiClient.GET("/api/me/messages"))
      ]);
      const character = page.character
        ? toCharacter((await unwrap(apiClient.GET("/api/me/"))).character)
        : BLANK_CHARACTER;

      return toMyPage(page, ranged, messages, character);
    }
  });
