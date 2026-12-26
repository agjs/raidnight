import type { IGettingStartedStepView } from "@/features/raid/components/GettingStartedStep/GettingStartedStep.types";

/**
 * A progress bar shows only while the step is still open and has a width to draw.
 */
export function showsMeter(step: IGettingStartedStepView): boolean {
  return !step.done && step.meterWidth !== null;
}
