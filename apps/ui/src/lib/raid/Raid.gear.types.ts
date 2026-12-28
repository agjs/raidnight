import type { IGearStep } from "@/lib/raid/Raid.types";

/** What a leader picks a gear bar from. */
export interface IGearSteps {
  steps: IGearStep[];
  /** The score of the step a new raid of this leader starts with; null for none. */
  defaultScore: number | null;
}
