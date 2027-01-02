import type { IPriorities, IRaidPlan } from "@/lib/raid/Raid.types";

export interface IWhyPlanDialogProps {
  plan: IRaidPlan;
  priorities: IPriorities | undefined;
  onClose: () => void;
}

export interface IWhyPlanDialogView {
  /** Null when the raid uses weights of its own instead of a preset. */
  preset: IPriorities["presets"][number] | null;
  /** Null when the reader is not in this plan. */
  satOut: number | null;
  /** How many bosses the night has. */
  bossCount: number;
}
