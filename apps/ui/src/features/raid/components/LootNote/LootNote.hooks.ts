import { localDayLabel, localTime } from "@/lib/time/dates.local";

import { useToast } from "@/components/ui/Toast/index";

import { useCheckGearMutation } from "@/features/raid/Raid.gear.mutations";
import { COPY } from "@/features/raid/components/LootNote/LootNote.constants";
import type { ILootNoteProps } from "@/features/raid/components/LootNote/LootNote.types";

export function useLootNote({
  raidId,
  gearReadAt,
  filter,
  bestInSlot,
  isWornKnown
}: ILootNoteProps) {
  const check = useCheckGearMutation();
  const toast = useToast();
  const date = gearReadAt === undefined ? null : new Date(gearReadAt);

  return {
    isBis: filter === "bis",
    isSuggested: filter === "suggested",
    note: isWornKnown ? COPY.comparisons : COPY.strongest,
    gear:
      date === null
        ? COPY.noGear
        : `${COPY.read}${localDayLabel(date)} · ${localTime(date)}`,
    refreshLabel: check.isPending ? COPY.loading : COPY.refresh,
    isChecking: check.isPending,
    onRefresh: () => {
      check.mutate([raidId], {
        onSuccess: (answer) => {
          toast(COPY[answer.status]);
        },
        onError: (error) => {
          toast(error.message);
        }
      });
    },
    isUsable: filter === "usable",
    isAll: filter === "all",
    totalPieces: bestInSlot?.total ?? 0,
    piecesInRaid: bestInSlot?.inRaid ?? 0
  };
}
