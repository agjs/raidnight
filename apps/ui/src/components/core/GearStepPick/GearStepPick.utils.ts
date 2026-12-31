import type { IGearStep } from "@/lib/raid/Raid.types";

import { COPY } from "@/components/core/GearStepPick/GearStepPick.constants";

/** What the chosen step asks for, in one line: what it means and the gear score. */
export function gearStepNote(steps: IGearStep[], value: number | null): string {
  const chosen = steps.find((step) => step.score === value);

  return chosen === undefined
    ? COPY.noneNote
    : `${chosen.about}${COPY.scoreLead}${String(chosen.score)}`;
}
