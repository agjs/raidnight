import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import type { IBattlenetCharacter } from "@/lib/character/Character.types";
import { apiClient } from "@/lib/http/apiClient";
import { SHARED_KEYS } from "@/lib/queries/Shared.constants";

/** The characters on the player's Battle.net account, right after signing in with it. */
export const useBattlenetCharacters = () =>
  useQuery({
    queryKey: SHARED_KEYS.battlenetCharacters(),
    queryFn: (): Promise<IBattlenetCharacter[]> =>
      unwrap(apiClient.GET("/api/auth/battlenet/characters"))
  });
