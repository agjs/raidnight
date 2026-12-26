import { usePriorities } from "@/lib/raid/Raid.planning.queries";

import { useToast } from "@/components/ui/Toast/index";

import { useSetRaidPrioritiesMutation } from "@/features/lead/Lead.presets.mutations";
import { COPY } from "@/features/lead/components/PlaysFirst/PlaysFirst.constants";
import type {
  IPlaysFirstProps,
  IPlaysFirstView
} from "@/features/lead/components/PlaysFirst/PlaysFirst.types";

/** Picking a preset saves it at once, which rebuilds the line-up. */
export function usePlaysFirst({
  raidId,
  onClose
}: IPlaysFirstProps): IPlaysFirstView {
  const { data } = usePriorities(raidId);
  const save = useSetRaidPrioritiesMutation();
  const toast = useToast();

  const rows = (data?.presets ?? []).map((preset) => ({
    id: preset.id,
    name: preset.name,
    about: preset.about === "" ? COPY.ownPreset : preset.about,
    isChosen: data?.presetId === preset.id,
    handlePick: () => {
      save.mutate([raidId, preset.id, preset.weights, preset.minimums], {
        onSuccess: () => {
          toast(`${preset.name}: ${COPY.updated}`);
          onClose();
        }
      });
    }
  }));

  return { rows, isSaving: save.isPending };
}
