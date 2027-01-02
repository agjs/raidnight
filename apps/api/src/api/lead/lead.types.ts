import type { IFacts, RaidRow } from "../raids";
import type * as schema from "../../clients/postgres/schema";

export interface IMinimums {
  gearMin: number | null;
  noShowsAllowed: number | null;
  longestWaitSpots: number;
}

export interface IPresetInput {
  name: string;
  about?: string;
  weights: Record<string, number>;
  minimums?: IMinimums;
}

export interface IPrioritiesInput {
  presetSlug?: string;
  weights?: Record<string, number>;
  minimums?: IMinimums;
}

export type IPin = "in" | "out" | null;

export type ReservesAction = "lock" | "open" | "auto";

export type AttendanceResult =
  "attended" | "late" | "cancelled_in_time" | "no_show";

export interface IAttendanceEntry {
  characterId: string;
  result: AttendanceResult;
}

export interface IStartTimesQuery {
  raidKey: string;
  hours?: string;
  except?: string;
}

export type CandidateRaid = Pick<
  RaidRow,
  "communityId" | "raidKey" | "lengthHours"
> & {
  // the bosses that need no players: dead since an earlier night
  bossesDown?: readonly number[];
  // count these characters alone; everyone in the community when left out
  only?: readonly string[];
  // leave out the starts from this moment on
  before?: Date | null;
};

/** A boss as the next night of a raid needs to know it. */
export interface INextNightBoss {
  id: number;
  position: number;
  name: string;
}

/** The next night of a raid, as its leader decides it. */
export interface IContinueInput {
  startsAt: number;
  bossesDown: number[];
}

export interface IBookedRaid {
  startsAt: Date;
  lengthHours: number;
  name: string;
  status: string;
  continuesRaidId: string | null;
  bossesDown: number[];
}

export interface IPrioritySnapshot {
  weights: Record<string, number>;
  minimums: IMinimums;
  presetSlug: string | null;
}

export type ManageVerb = "cancel" | "restore";

export interface IBossNeeds {
  needTanks: number;
  needHealers: number;
  needDamage: number;
}

export interface IReserveRow {
  characterId: string;
  itemId: number;
}

export interface IDropRow {
  itemId: number;
  position: number;
}

// Plan rows and decision records for one run, built from the planner's answer before anything is written.
export interface IRosterWrite {
  planRows: (typeof schema.planEntries.$inferInsert)[];
  decisionRows: (typeof schema.decisions.$inferInsert)[];
}

export interface IPlanEntryRow {
  bossId: number;
  characterId: string;
  role: string;
}

export interface IWornItem {
  characterId: string;
  slot: string;
  enchant: string | null;
}

export interface IRosterEntry {
  characterId: string;
  benched: boolean;
}

export interface IReadinessContext {
  charById: ReadonlyMap<
    string,
    { firstName: string; cls: string; mainRole: string }
  >;
  factsById: ReadonlyMap<string, IFacts>;
  wornById: ReadonlyMap<string, IWornItem[]>;
  verifiedIds: ReadonlySet<string>;
  pickedIds: ReadonlySet<string>;
  medianGear: number | null;
  gearScoreCount: number;
}

export interface IReadinessRow {
  characterId: string;
  name: string;
  cls: string;
  role: string;
  benched: boolean;
  gear: number | null;
  flags: string[];
}

export interface IProposalInput {
  communityId: string;
  raidKey: string;
  leaderUserId: string;
  leaderTz: string | null;
  lengthHours: number | null;
  options: number;
  startsAt?: number | null;
  // the gear bar the raid starts with: the score of a step, or null for none
  gearMin: number | null;
}

// Minimums as they may have been saved: snapshots from before longestWaitSpots have no such key.
export type IStoredMinimums = Omit<IMinimums, "longestWaitSpots"> & {
  longestWaitSpots?: number;
};
