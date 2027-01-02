import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { SHARED_KEYS } from "@/lib/queries/Shared.constants";
import { forgetShared } from "@/lib/session/Session.record";

/** Leader: starts a raid of the catalog; with a start (epoch ms) it is confirmed at once. */
export function useStartRaidMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([raidKey, lengthHours, startsAt, gearMin]: [
      raidKey: string,
      lengthHours: number | null,
      startsAt?: number | null,
      // the gear bar: a step's score, null for none; left out, the raid takes the leader's default
      gearMin?: number | null
    ]) =>
      unwrap(
        apiClient.POST("/api/lead/raids", {
          body: {
            raidKey,
            lengthHours,
            startsAt: startsAt ?? null,
            ...(gearMin === undefined ? {} : { gearMin })
          }
        })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

/** A leader continues a raid on another night: without the dead bosses, with the players of this night asked first. */
export function useContinueRaidMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([raidId, startsAt, bossesDown]: [
      raidId: string,
      startsAt: number,
      bossesDown: number[]
    ]) =>
      unwrap(
        apiClient.POST("/api/lead/raids/{id}/continue", {
          params: { path: { id: raidId } },
          body: { startsAt, bossesDown }
        })
      ),
    onSuccess: async (_next, [raidId]) => {
      const asked = SHARED_KEYS.nextNight(raidId);

      forgetShared();
      // the dialog is still open here, and a raid that went on has no next night to ask for
      await queryClient.invalidateQueries({
        queryKey: asked,
        refetchType: "none"
      });
      await queryClient.invalidateQueries({
        predicate: ({ queryKey }) => queryKey[0] !== asked[0]
      });
    }
  });
}

/** A leader ends a raid that has started: it becomes the record, and its players are asked whether they came. */
export function useEndRaidMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([raidId]: [raidId: string]) =>
      unwrap(
        apiClient.POST("/api/lead/raids/{id}/end", {
          params: { path: { id: raidId } }
        })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

/** A leader puts a raid's gear bar on a step; null takes it away. Nobody signed up is dropped. */
export function useSetGearBarMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, score]: [
      raidId: string,
      score: number | null
    ]) =>
      unwrap(
        apiClient.POST("/api/lead/raids/{id}/gear-bar", {
          params: { path: { id: raidId } },
          body: { score }
        })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
