import { cn } from "@/lib/classnames/cn";

import type { IGettingStartedStepView } from "@/features/raid/components/GettingStartedStep/GettingStartedStep.types";
import { showsMeter } from "@/features/raid/components/GettingStartedStep/GettingStartedStep.utils";

export interface IGettingStartedStepViewModel {
  className: string;
  markClassName: string;
  titleClassName: string;
  showMeter: boolean;
  meterWidth: string;
}

/**
 * Derives what the step draws: its class, and whether its bar shows at all.
 */
export function useGettingStartedStep(
  step: IGettingStartedStepView
): IGettingStartedStepViewModel {
  return {
    className:
      "flex min-h-[58px] items-center gap-3.5 border-t border-hairline py-2 first:border-t-0",
    markClassName: cn(
      "grid size-6 flex-none place-items-center rounded-full border-[1.5px]",
      step.done ? "border-brass bg-brass text-ink" : "border-rule-strong"
    ),
    titleClassName: cn(
      "block text-[15px]",
      step.done ? "text-muted" : "text-fg"
    ),
    showMeter: showsMeter(step),
    meterWidth: step.meterWidth ?? ""
  };
}
