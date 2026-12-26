import {
  DAY_MS,
  NIGHT_COPY
} from "@/features/lead/components/Organize/Organize.constants";
import type { IRichPart } from "@/features/lead/components/Organize/Organize.types";
import {
  currentTimeMs,
  plainPart
} from "@/features/lead/components/Organize/Organize.utils";

/** Whole days from now until the start, never below zero. */
export function daysUntil(startMs: number): number {
  return Math.max(0, Math.round((startMs - currentTimeMs()) / DAY_MS));
}

export function startsText(days: number): string {
  if (days === 0) {
    return "today";
  }

  if (days === 1) {
    return "tomorrow";
  }

  return `in ${String(days)} days`;
}

/** The line under the raid-night title: live, needs a time, or when it starts. */
export function nightState(
  started: boolean,
  confirmed: boolean,
  days: number
): IRichPart[] {
  if (started) {
    return [plainPart(NIGHT_COPY.live)];
  }

  if (!confirmed) {
    return [plainPart(NIGHT_COPY.needsTime)];
  }

  return [plainPart(`Starts ${startsText(days)}${NIGHT_COPY.reserves}`)];
}

export function endedText(asked: number): string {
  const word = asked === 1 ? "player" : "players";

  return `Raid ended. ${String(asked)} ${word} asked if they came.`;
}

export function cancelledText(told: number): string {
  const word = told === 1 ? "player" : "players";

  return `Raid cancelled. ${String(told)} ${word} told.`;
}
