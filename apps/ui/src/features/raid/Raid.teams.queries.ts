import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";

import { RAID_KEYS } from "@/features/raid/Raid.constants";
import type { ITeamsPage } from "@/features/raid/Raid.teams.types";
import { toTeamsPage } from "@/features/raid/Raid.teams.utils";

/** Both teams of a raid that was split, side by side. */
export const useTeams = (raidId: string) =>
  useQuery({
    queryKey: RAID_KEYS.teams(raidId),
    queryFn: async (): Promise<ITeamsPage> =>
      toTeamsPage(
        await unwrap(
          apiClient.GET("/api/raids/{id}/teams", {
            params: { path: { id: raidId } }
          })
        )
      )
  });
