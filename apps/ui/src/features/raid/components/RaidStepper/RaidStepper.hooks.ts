import type { IRaidStepperProps } from "@/features/raid/components/RaidStepper/RaidStepper.types";

export function useRaidStepper({ onPrevious, onNext }: IRaidStepperProps) {
  return { onPrevious, onNext };
}
