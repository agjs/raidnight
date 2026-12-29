import { useProfilePathOf } from "@/components/core/ProfilePage/ProfilePage.hooks";
import { useToast } from "@/components/ui/Toast/index";

import { useAddBackToRaidMutation } from "@/features/raid/Raid.removal.mutations";
import { COPY } from "@/features/raid/components/RemovedList/RemovedList.constants";
import type {
  IRemovedListProps,
  IRemovedListViewProps
} from "@/features/raid/components/RemovedList/RemovedList.types";
import { removedLine } from "@/features/raid/components/RemovedList/RemovedList.utils";

export function useRemovedList({
  raidId,
  removed
}: IRemovedListProps): IRemovedListViewProps {
  const addBack = useAddBackToRaidMutation();
  const toast = useToast();
  const profilePathOf = useProfilePathOf();

  return {
    heading: `${COPY.heading}${String(removed.length)}`,
    rows: removed.map((player) => ({
      id: player.id,
      name: player.name,
      to: profilePathOf(player.id),
      cls: player.cls,
      line: removedLine(player),
      onAddBack: () => {
        addBack.mutate([raidId, player.id], {
          onSuccess: () => {
            toast(`${player.name}${COPY.backSuffix}`);
          },
          onError: (error) => {
            toast(error.message);
          }
        });
      }
    }))
  };
}
