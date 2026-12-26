import { type Role } from "../roles/roles.types";

/*
 * Who is offered a spot when someone drops. Pure: the rules from design.md "When someone drops".
 *   1. Reshuffle first: a rostered dual-spec player who may switch moves into the open group, and the
 *      opening becomes the group they leave (only when that group has spare players).
 *   2. Candidates in tiers: benched for this raid; then free for the whole raid but not on the roster;
 *      then no answer. Explicit "out" is never offered. Only players who can play the open group and
 *      meet the raid's minimums.
 *   3. Within a tier, the raid's priorities decide (higher score first, then lower id).
 *   4. Timing: more than a day ahead, one at a time with a few hours to answer; inside a day, one at a
 *      time with 20 minutes; inside an hour, the top three are asked at once and the first to accept gets it.
 */
export type Tier = 1 | 2 | 3;

export interface ICandidate {
  id: string;
  name: string;
  tier: Tier;
  score: number;
  canPlay: boolean; // main or switchable second role is in the open group
  meetsMinimums: boolean;
  answer: "in" | "out" | null;
}

// Kept under its own name for the loot code that imports it.
export type Candidate = ICandidate;

export type Timing =
  | { mode: "one"; count: 1; minutes: number }
  | { mode: "top"; count: 3; minutes: number };

export interface IReshuffle {
  moveId: string;
  from: Role;
  to: Role;
  openRole: Role;
}
