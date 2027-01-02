import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

import { RAID_KEYS } from "@/features/raid/Raid.constants";
import type {
  ISplitChoice,
  ITeamMove,
  ITeamsPage
} from "@/features/raid/Raid.teams.types";
import { afterMove } from "@/features/raid/Raid.teams.utils";

/** A leader makes two teams of a raid with more players than places. */
export function useSplitRaidMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ([raidId, choice]: [raidId: string, choice: ISplitChoice]) =>
      unwrap(
        apiClient.POST("/api/lead/raids/{id}/split", {
          params: { path: { id: raidId } },
          body: choice
        })
      ),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

/** A leader moves a player between the teams. The page shows it at once and takes it back if the server refuses. */
export function useMoveTeamMutation(raidId: string) {
  const queryClient = useQueryClient();
  const queryKey = RAID_KEYS.teams(raidId);

  return useMutation({
    // one move after the other, in the order the leader made them
    scope: { id: `teams-${raidId}` },
    mutationFn: (move: ITeamMove) =>
      unwrap(
        apiClient.POST("/api/lead/raids/{id}/teams/move", {
          params: { path: { id: raidId } },
          body: {
            characterId: move.characterId,
            to: move.to,
            ...(move.group === undefined ? {} : { group: move.group }),
            ...(move.swapWith === undefined ? {} : { swapWith: move.swapWith })
          }
        })
      ),
    onMutate: async (move) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<ITeamsPage>(queryKey, (page) =>
        page === undefined ? undefined : afterMove(page, move)
      );
    },
    onSettled: () => {
      // with another move on its way, the page is read again after that one
      if (queryClient.isMutating({ mutationKey: RAID_KEYS.moveTeam() }) > 1) {
        return undefined;
      }

      forgetShared();

      return queryClient.invalidateQueries();
    },
    mutationKey: RAID_KEYS.moveTeam()
  });
}

/** A leader makes one team of two again. */
export function useJoinTeamsMutation() {
  return useMutation({
    mutationFn: ([raidId]: [raidId: string]) =>
      unwrap(
        apiClient.POST("/api/lead/raids/{id}/teams/join", {
          params: { path: { id: raidId } }
        })
      ),
    onSuccess: () => {
      forgetShared();
    }
  });
}
