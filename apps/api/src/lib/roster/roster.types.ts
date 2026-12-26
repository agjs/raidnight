import { type Group, type Needs, type Role } from "../roles/roles.types";

/*
 * Roster planner. Pure: same input, same output.
 *
 * 1. Who is in: pinned-in players first, then by score. Up to size + overflow (default 30%) play;
 *    past that the lowest scores are benched. Pinned-out players are never in.
 * 2. Sit-outs: when more play than a boss needs, the extra players sit that boss. Each player has a
 *    sit quota over the whole raid; lower scores get bigger quotas, so they sit more. Sitters are
 *    picked by most quota left, then lowest score. A player protecting a boss (explicit pick or a
 *    reserve on it) does not sit that boss unless nobody else can.
 * 3. Role switches: when a group is short on a boss, a dual-spec player who is allowed to switch
 *    moves from a group that has spare players.
 * Every choice is recorded with the rule that made it.
 */
export interface IPlayerIn {
  id: string;
  name: string;
  main: Role;
  second: Role | null;
  canSwitch: boolean;
  score: number;
  pinned: "in" | "out" | null;
  explicitProtect: number | null; // boss index the player protects, at most one
  reservedBosses: number[]; // boss indices the player holds reserves on
}

export interface IBossIn {
  name: string;
  needs: Needs;
}

export interface IRosterInput {
  size: number;
  overflow: number;
  players: IPlayerIn[];
  bosses: IBossIn[];
}

export type Slot = Role | "out";

export interface ISitRecord {
  id: string;
  group: Group;
  rule: "quota" | "protection-overridden";
  quotaLeft: number;
  score: number;
}

export interface ISwitchRecord {
  id: string;
  from: Role;
  to: Role;
}

export interface IBossPlan {
  index: number;
  name: string;
  lineup: Record<string, Slot>;
  sitting: ISitRecord[];
  switches: ISwitchRecord[];
  shortages: { group: Group; short: number }[];
}

export interface IRosterResult {
  inRaid: string[];
  benched: string[];
  quotas: Record<string, number>;
  bosses: IBossPlan[];
  record: IRosterRecord;
}

export interface IRosterRecord {
  kind: "roster";
  rules: string[];
  capacity: number;
  candidates: {
    id: string;
    name: string;
    score: number;
    main: Role;
    pinned: string | null;
    outcome: "in" | "benched" | "out";
  }[];
  quotas: Record<string, number>;
  bosses: {
    index: number;
    name: string;
    sitting: string[];
    sits?: ISitRecord[];
    switches: ISwitchRecord[];
    shortages: { group: Group; short: number }[];
  }[];
}

export interface IRosterChange {
  id: string;
  name: string;
  kind: "in" | "out" | "switch";
  from?: Slot;
  to?: Slot;
}
