import { useToast } from "@/components/ui/Toast/index";

import { useLetInMutation } from "@/features/raid/Raid.gear.mutations";
import { COPY } from "@/features/raid/components/GearList/GearList.constants";
import type {
  IGearListProps,
  IGearListViewProps
} from "@/features/raid/components/GearList/GearList.types";
import { gearLine } from "@/features/raid/components/GearList/GearList.utils";

export function useGearList({
  raidId,
  below,
  onRemove
}: IGearListProps): IGearListViewProps {
  const letIn = useLetInMutation();
  const toast = useToast();

  return {
    heading: `${COPY.heading}${String(below.length)}`,
    rows: below.map((player) => ({
      id: player.id,
      name: player.name,
      cls: player.cls,
      line: gearLine(player),
      isSignedUp: player.signedUp,
      onLetIn: () => {
        letIn.mutate([raidId, player.id], {
          onSuccess: () => {
            toast(`${player.name}${COPY.letInSuffix}`);
          },
          onError: (error) => {
            toast(error.message);
          }
        });
      },
      onRemove: () => {
        onRemove({ id: player.id, name: player.name });
      }
    }))
  };
}
