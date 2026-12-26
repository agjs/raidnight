import type { ReactNode } from "react";

/** One of the three steps, already worded and measured by the hook. */
export interface IGettingStartedStepView {
  title: string;
  text: string;
  done: boolean;
  /** CSS width of the progress bar; null when the step has no bar or is done. */
  meterWidth: string | null;
}

export interface IGettingStartedStepProps {
  step: IGettingStartedStepView;
  children?: ReactNode;
}
