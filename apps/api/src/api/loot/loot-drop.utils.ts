import { TIER_LABEL } from "../../lib/replacement/replacement.constants";
import {
  type Candidate,
  type Timing,
} from "../../lib/replacement/replacement.types";
import { type Role } from "../../lib/roles/roles.types";
import { type IDropRecord } from "./loot-drop.types";
import { parseRole } from "./loot-offers.utils";

/*
 * Decision rows keep their record as free-form JSON. A drop row is one this feature wrote, so these checks
 * cover the fields the replacement reads; any other row is skipped rather than trusted.
 */
export function isDropRecord(value: unknown): value is IDropRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    "role" in value &&
    typeof value.role === "string" &&
    parseRole(value.role) !== undefined &&
    "candidates" in value &&
    Array.isArray(value.candidates) &&
    "timing" in value &&
    typeof value.timing === "object" &&
    value.timing !== null
  );
}

export interface IBuildDropRecordInput {
  droppedName: string;
  raidName: string;
  late: boolean;
  // set when a leader took the player out: their name. It is then no drop of the player's, and never a late one
  removedBy?: string | null;
  cutoffHours: number;
  openRole: Role;
  timing: Timing;
  candidates: Candidate[];
}

// Pure: the record the leaders and the player read back, written when a rostered player drops out.
export function buildDropRecord(input: IBuildDropRecordInput): IDropRecord {
  const removedBy = input.removedBy ?? null;
  const late = removedBy === null && input.late;

  return {
    title:
      removedBy === null
        ? `${input.droppedName} dropped out of ${input.raidName}`
        : `${input.droppedName} was removed from ${input.raidName} by ${removedBy}`,
    rules: [
      howLeft(removedBy, late, input.cutoffHours),
      "Nobody is moved to another role without being asked, so the spot is for the same role",
      "Candidates: benched first, then free for the whole raid, then no answer; ranked by the raid's priorities",
    ],
    role: input.openRole,
    late,
    reshuffle: null,
    timing: input.timing,
    candidates: input.candidates.map((candidate) => ({
      id: candidate.id,
      name: candidate.name,
      tier: candidate.tier,
      reason: TIER_LABEL[candidate.tier],
      score: candidate.score,
    })),
  };
}

// The first line of the record: how the place came open, and whether that counts against the player.
function howLeft(
  removedBy: string | null,
  late: boolean,
  cutoffHours: number
): string {
  if (removedBy !== null) {
    return "A leader's decision, so it does not count against the player";
  }

  return late
    ? `Dropped less than ${cutoffHours} hours before the start, so it counts as a late drop`
    : "Dropped in good time";
}
