import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";

import { RAID_KEYS } from "@/features/raid/Raid.constants";
import { toPastRaids, toReserveBoard } from "@/features/raid/Raid.utils";

/** Everyone's reserves on a raid. Every change to a reserve, hold or sale refetches it with the rest. */
export const useReserveBoard = (raidId: string) =>
  useQuery({
    placeholderData: keepPreviousData,
    queryKey: RAID_KEYS.reserveBoard(raidId),
    queryFn: async () =>
      toReserveBoard(
        await unwrap(
          apiClient.GET("/api/raids/{id}/reserves/all", {
            params: { path: { id: raidId } }
          })
        )
      )
  });

/** The community's ended raids, newest first, as many as asked for. */
export const usePastRaids = (limit: number) =>
  useQuery({
    placeholderData: keepPreviousData,
    queryKey: RAID_KEYS.pastRaids(limit),
    queryFn: async () =>
      toPastRaids(
        await unwrap(
          apiClient.GET("/api/past-raids", {
            params: { query: { limit } }
          })
        )
      )
  });
