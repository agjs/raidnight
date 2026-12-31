import type { IGearStep } from "@/lib/raid/Raid.types";

export interface IGearStepPickProps {
  steps: IGearStep[];
  /** The score of the chosen step; null for none. */
  value: number | null;
  onChange: (score: number | null) => void;
}

/** One choice as the row shows it. */
export interface IGearStepOption {
  key: string;
  label: string;
  isOn: boolean;
  onSelect: () => void;
}

export interface IGearStepPickView {
  options: IGearStepOption[];
  /** What the chosen step means, in one line. */
  note: string;
}
