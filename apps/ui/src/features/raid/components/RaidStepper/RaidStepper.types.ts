export interface IRaidStepperProps {
  /** Whether there is an earlier raid, and a later one, to step to. */
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
}
