import { useNavigate } from "react-router-dom";

import { useQueryClient } from "@tanstack/react-query";

import { useToast } from "@/components/ui/Toast/index";

import { useJoinTeamsMutation } from "@/features/raid/Raid.teams.mutations";
import type { IJoinTeamsDialogProps } from "@/features/raid/components/JoinTeamsDialog/JoinTeamsDialog.types";
import { sentence } from "@/features/raid/components/LineUp/LineUpEdit.utils";
import { pathOf } from "@/features/raid/components/RaidPage/RaidPage.utils";

export function useJoinTeamsDialog({ raidId, onClose }: IJoinTeamsDialogProps) {
  const join = useJoinTeamsMutation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const toast = useToast();

  return {
    isPending: join.isPending,
    onJoin: () => {
      join.mutate([raidId], {
        onSuccess: (first) => {
          onClose();
          // this page shows two teams that are no more: it is left before anything is read again
          void navigate(pathOf(first.raidId, "lineup"), { replace: true });
          void queryClient.invalidateQueries();
        },
        onError: (error) => {
          toast(sentence(error.message));
        }
      });
    }
  };
}
