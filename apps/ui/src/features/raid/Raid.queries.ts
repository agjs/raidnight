import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";

import { RAID_KEYS } from "@/features/raid/Raid.constants";
import { toRaidLoot } from "@/features/raid/Raid.loot.utils";
import { toRaidRecord } from "@/features/raid/Raid.record.utils";
import type {
  IAssignable,
  ILineUpOption,
  LineUpGroup
} from "@/features/raid/Raid.types";

/** Leader: the moves for one player on one boss. Fetched when a menu opens; off until then. */
export const useLineUpOptions = (
  raidId: string,
  bossIndex: number,
  characterId: string,
  opts: { later: boolean; withCharacterId?: string },
  enabled: boolean
) =>
  useQuery({
    queryKey: RAID_KEYS.lineupOptions(
      raidId,
      bossIndex,
      characterId,
      opts.later,
      opts.withCharacterId ?? null
    ),
    queryFn: async (): Promise<ILineUpOption[]> => {
      const { options } = await unwrap(
        apiClient.POST("/api/lead/raids/{id}/lineup/options", {
          params: { path: { id: raidId } },
          body: {
            bossPosition: bossIndex + 1,
            characterId,
            later: opts.later,
            withCharacterId: opts.withCharacterId
          }
        })
      );

      return options;
    },
    enabled,
    staleTime: 0
  });

/** Leader: the members who can be signed up into an open place. Fetched when the drawer opens. */
export const useAssignable = (raidId: string, group: LineUpGroup | undefined) =>
  useQuery({
    queryKey: RAID_KEYS.assignable(raidId, group ?? null),
    queryFn: async (): Promise<IAssignable[]> => {
      const { players } = await unwrap(
        apiClient.GET("/api/lead/raids/{id}/assignable", {
          params: {
            path: { id: raidId },
            query: group === undefined ? {} : { group }
          }
        })
      );

      return players;
    },
    staleTime: 0
  });

export const useRaidLoot = (raidId: string) =>
  useQuery({
    placeholderData: keepPreviousData,
    queryKey: RAID_KEYS.loot(raidId),
    queryFn: async () =>
      toRaidLoot(
        raidId,
        await unwrap(
          apiClient.GET("/api/raids/{id}/loot", {
            params: { path: { id: raidId } }
          })
        )
      )
  });

/** The record of a raid night: the fights, what each player did in them, and who got what. */
export const useRaidRecord = (raidId: string) =>
  useQuery({
    queryKey: RAID_KEYS.record(raidId),
    queryFn: async () =>
      toRaidRecord(
        await unwrap(
          apiClient.GET("/api/raids/{id}/record", {
            params: { path: { id: raidId } }
          })
        )
      )
  });
