import { COPY } from "@/components/core/GearStepPick/GearStepPick.constants";
import type {
  IGearStepPickProps,
  IGearStepPickView
} from "@/components/core/GearStepPick/GearStepPick.types";
import { gearStepNote } from "@/components/core/GearStepPick/GearStepPick.utils";

export function useGearStepPick({
  steps,
  value,
  onChange
}: IGearStepPickProps): IGearStepPickView {
  const chosen = steps.find((step) => step.score === value);

  return {
    options: [
      {
        key: "none",
        label: COPY.none,
        isOn: chosen === undefined,
        onSelect: () => {
          onChange(null);
        }
      },
      ...steps.map((step) => ({
        key: String(step.score),
        label: step.name,
        isOn: step.score === chosen?.score,
        onSelect: () => {
          onChange(step.score);
        }
      }))
    ],
    note: gearStepNote(steps, value)
  };
}
