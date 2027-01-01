import { randomBytes } from "node:crypto";

import { SETTLE_HOURS } from "./lead.constants";
import { type IStoredMinimums } from "./lead.types";
import { weightsOf, type ICharacterRow, type RaidRow } from "../raids";
import { ApiErrors } from "../../lib/errors";
import { requireFirst } from "../../lib/collections/require";
import { gearMinOf } from "../../lib/gear/gear-bar";
import { DEFAULT_MINIMUMS } from "../../lib/priorities/priorities.constants";
import { type IMinimums } from "../../lib/priorities/priorities.types";
import { BUILTIN_PRESETS, checkWeights } from "../../lib/priorities/priorities";
import { groupOf } from "../../lib/roles/roles";
import { ROLES } from "../../lib/roles/roles.constants";
import { type Role } from "../../lib/roles/roles.types";
import { type IMissing } from "../../lib/shortage/shortage.types";
import { HOUR_MS } from "../../lib/time/time.constants";
import { nowMs } from "../../lib/time/now";

/** Narrows a stored text value to a role. Plan rows keep the role as text, so every read goes through this. */
export function isRole(value: string): value is Role {
  return ROLES.some((role) => role === value);
}

// Snapshots saved before longestWaitSpots existed have no such key: they keep the old default of two.
export function minimumsOf(stored: IStoredMinimums): IMinimums {
  return {
    ...stored,
    // the gear minimum is one of the named steps: a number from before the steps reads as the step it reaches
    gearMin: gearMinOf(stored.gearMin),
    longestWaitSpots:
      stored.longestWaitSpots ?? DEFAULT_MINIMUMS.longestWaitSpots,
  };
}

// Priorities for a raid: the snapshot on the raid, or Balanced when none is set yet.
export function prioritiesOf(raid: RaidRow) {
  if (raid.priorities) {
    return {
      weights: weightsOf({ weights: raid.priorities.weights }),
      minimums: minimumsOf(raid.priorities.minimums),
    };
  }

  const balanced = requireFirst(BUILTIN_PRESETS, "the Balanced preset");

  return {
    weights: balanced.weights,
    minimums: DEFAULT_MINIMUMS,
  };
}

/**
 * Whether a settled line-up can be reopened: only while the automatic settle time is still ahead. After that the
 * players have been told their places for good.
 */
export function canReopen(raid: RaidRow, now: number = nowMs()): boolean {
  return (
    raid.status === "confirmed" &&
    raid.settledAt !== null &&
    raid.startsAt.getTime() - SETTLE_HOURS * HOUR_MS > now
  );
}

export function newPresetSlug() {
  return `p-${randomBytes(4).toString("hex")}`;
}

// Weights from a request: unknown factors and out-of-range values are a 400, not a server error.
export function weightsFrom(input: Record<string, unknown>) {
  try {
    return checkWeights(input);
  } catch (error: unknown) {
    throw ApiErrors.badRequest(
      error instanceof Error ? error.message : "bad weights"
    );
  }
}

export function standingLabel(standing: { core: boolean; isNew: boolean }) {
  if (standing.core) {
    return "Core";
  }

  return standing.isNew ? "New" : "Regular";
}

/** Whether a character plays one of the missing groups: with the main role, or the second one they will switch to. */
export function canFill(
  character: Pick<ICharacterRow, "mainRole" | "secondRole" | "switchOk">,
  missing: readonly IMissing[]
): boolean {
  const plays = [groupOf(character.mainRole)];

  if (character.switchOk && character.secondRole !== null) {
    plays.push(groupOf(character.secondRole));
  }

  return missing.some(({ group }) => plays.includes(group));
}
