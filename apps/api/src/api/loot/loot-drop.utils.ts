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
  cutoffHours: number;
  openRole: Role;
  timing: Timing;
  candidates: Candidate[];
}

// Pure: the record the leaders and the player read back, written when a rostered player drops out.
export function buildDropRecord(input: IBuildDropRecordInput): IDropRecord {
  return {
    title: `${input.droppedName} dropped out of ${input.raidName}`,
    rules: [
      input.late
        ? `Dropped less than ${input.cutoffHours} hours before the start, so it counts as a late drop`
        : "Dropped in good time",
      "Nobody is moved to another role without being asked, so the spot is for the same role",
      "Candidates: benched first, then free for the whole raid, then no answer; ranked by the raid's priorities",
    ],
    role: input.openRole,
    late: input.late,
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
