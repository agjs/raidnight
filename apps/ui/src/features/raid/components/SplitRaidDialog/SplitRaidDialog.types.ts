import type { IRaidPlan, IStartOptions } from "@/lib/raid/Raid.types";

export interface ISplitRaidDialogProps {
  plan: Pick<IRaidPlan, "raid" | "players" | "bench">;
  onClose: () => void;
}

export interface ISplitChip {
  key: string;
  label: string;
  isOn: boolean;
  onSelect: () => void;
}

export interface ISplitRaidDialogView {
  /** "15 signed up for 10 places." Null while everyone fits. */
  count: string | null;
  modes: ISplitChip[];
  /** What the chosen way of sharing the players does. */
  modeHint: string;
  times: ISplitChip[];
  timeHint: string;
  /** Null while Team B raids at the same time, and until the evenings are known. */
  time: {
    options: IStartOptions;
    value: number | null;
    onChange: (start: number | null) => void;
  } | null;
  leaders: ISplitChip[];
  /** Null when the teams start empty: nothing can be said to be missing yet. */
  ask: { isOn: boolean; onToggle: () => void } | null;
  submitLabel: string;
  isSubmitDisabled: boolean;
  onSubmit: () => void;
  onClose: () => void;
}

export interface ISplitRaidDialogViewProps {
  view: ISplitRaidDialogView;
}
