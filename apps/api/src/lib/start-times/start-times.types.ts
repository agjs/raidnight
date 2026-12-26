import { type Needs, type Role } from "../roles/roles.types";

/*
 * Candidate raid start times, ranked by fixed rules. Pure.
 * Rank: every role filled, then most core players free, then spare players per role, then most players.
 */
export interface IPerson {
  id: string;
  main: Role;
  second: Role | null;
  canSwitch: boolean;
  core: boolean;
}

export interface ICandidate {
  start: number;
  free: IPerson[];
}

export interface IRankedTime {
  start: number;
  free: number;
  core: number;
  have: Needs;
  need: Needs;
  spare: Needs;
  filled: boolean;
}
