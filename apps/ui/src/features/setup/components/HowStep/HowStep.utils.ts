import type { RaidRole } from "@/lib/game/Game.types";
import type { IUsualSlot } from "@/lib/time/Time.types";
import { WEEK_DAYS } from "@/lib/time/dates";
import { clock, nightRange } from "@/lib/time/nights";

import {
  FULL_DAY_NAME,
  ROLE_LABEL
} from "@/features/setup/components/HowStep/HowStep.constants";
import type { IHowDayLine } from "@/features/setup/components/HowStep/HowStep.types";

/** One line a day, as the weekly check writes them, for the days that have hours. */
export function usualDayLines(usual: IUsualSlot[]): IHowDayLine[] {
  const lines: IHowDayLine[] = [];

  for (const day of WEEK_DAYS) {
    const range = nightRange(usual, day);

    if (range) {
      lines.push({
        day: FULL_DAY_NAME[day],
        range: `${clock(range.from)} to ${clock(range.until)}`
      });
    }
  }

  return lines;
}

export function roleLabel(role: RaidRole): string {
  if (role === "tank") {
    return ROLE_LABEL.tank;
  }

  if (role === "healer") {
    return ROLE_LABEL.healer;
  }

  return ROLE_LABEL.damage;
}
