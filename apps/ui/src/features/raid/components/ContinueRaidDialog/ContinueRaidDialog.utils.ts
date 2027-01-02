import type { INextNight } from "@/lib/raid/Raid.types";

import { findBestRow } from "@/components/core/TimePick/index";

import { COPY } from "@/features/raid/components/ContinueRaidDialog/ContinueRaidDialog.constants";
import type {
  IContinueChoice,
  IContinueDraft
} from "@/features/raid/components/ContinueRaidDialog/ContinueRaidDialog.types";

/** What the leader has chosen: the bosses on record as dead and the best evening, until they say otherwise. */
export function choiceOf(
  night: INextNight,
  draft: IContinueDraft
): IContinueChoice {
  return {
    down:
      draft.down ??
      night.bosses.filter((boss) => boss.down).map((boss) => boss.position),
    startsAt:
      draft.startsAt === undefined
        ? (findBestRow(night.times.rows)?.start ?? null)
        : draft.startsAt
  };
}

export function toggled(down: number[], position: number): number[] {
  return down.includes(position)
    ? down.filter((other) => other !== position)
    : [...down, position];
}

/** Whether any start is left to pick before the raid resets. */
export function hasEvening(night: INextNight): boolean {
  return (night.times.quarters ?? night.times.rows).length > 0;
}

/** Why the raid cannot go on as the leader has it, or null when it can. */
export function problemOf(
  night: INextNight,
  choice: IContinueChoice
): string | null {
  if (choice.down.length === night.bosses.length) {
    return COPY.allDown;
  }

  if (!hasEvening(night)) {
    return COPY.noEvening;
  }

  return choice.startsAt !== null && choice.startsAt >= night.resetsAt
    ? COPY.afterReset
    : null;
}
