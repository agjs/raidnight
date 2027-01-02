import { keepPreviousData, skipToken, useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { SHARED_KEYS } from "@/lib/queries/Shared.constants";
import type {
  INextNight,
  IPriorities,
  IReserveState,
  IStartOptions
} from "@/lib/raid/Raid.types";
import {
  toPriorities,
  toReserveState,
  toStartOptionsQuery
} from "@/lib/raid/Raid.utils";

export const useReserves = (raidId: string) =>
  useQuery({
    placeholderData: keepPreviousData,
    queryKey: SHARED_KEYS.reserves(raidId),
    queryFn: async (): Promise<IReserveState> =>
      toReserveState(
        await unwrap(
          apiClient.GET("/api/raids/{id}/reserves", {
            params: { path: { id: raidId } }
          })
        )
      )
  });

export const usePriorities = (raidId: string, enabled = true) =>
  useQuery({
    queryKey: SHARED_KEYS.priorities(raidId),
    queryFn: async (): Promise<IPriorities> => {
      const [view, presets] = await Promise.all([
        unwrap(
          apiClient.GET("/api/lead/raids/{id}/priorities", {
            params: { path: { id: raidId } }
          })
        ),
        unwrap(apiClient.GET("/api/lead/presets"))
      ]);

      return toPriorities(view, presets);
    },
    enabled
  });

/** What a leader decides on before the raid goes on another night. */
export const useNextNight = (raidId: string) =>
  useQuery({
    queryKey: SHARED_KEYS.nextNight(raidId),
    queryFn: async (): Promise<INextNight> => {
      const { resetsAt, ...night } = await unwrap(
        apiClient.GET("/api/lead/raids/{id}/continue", {
          params: { path: { id: raidId } }
        })
      );

      return { ...night, resetsAt: Date.parse(resetsAt) };
    }
  });

export const useStartOptions = (
  raidKey: string | null,
  hours: number | null,
  except: number | null = null
) =>
  useQuery({
    queryKey: SHARED_KEYS.startOptions(raidKey, hours, except),
    queryFn:
      raidKey === null
        ? skipToken
        : (): Promise<IStartOptions> =>
            unwrap(
              apiClient.GET("/api/lead/start-times", {
                params: {
                  query: toStartOptionsQuery(raidKey, hours, except)
                }
              })
            )
  });
