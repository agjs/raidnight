import { type FactorKey } from "../priorities/priorities.types";
import { type ISitRecord } from "../roster/roster.types";

/*
 * "Why?" for a roster decision, built only from the stored record. Pure: the record in, the words out.
 * The AI does not take part; every name and number comes from the record (design.md, "Reasons").
 */

// The shape runRoster stores in decisions.record for kind "roster" (one row per candidate, subject set).
export interface IStoredRoster {
  kind: "roster";
  size: number;
  capacity: number;
  overflowPct: number;
  signed: number;
  playing: number;
  benched: number;
  rules: string[];
  candidates: {
    id: string;
    name: string;
    score: number;
    main: string;
    pinned: string | null;
    outcome: "in" | "benched" | "out";
  }[];
  quotas: Record<string, number>;
  // sits: for each player sitting out this boss, the rule that decided it (absent on records from before it was kept)
  bosses: {
    index: number;
    name: string;
    sitting: string[];
    sits?: ISitRecord[];
  }[];
  priorities: {
    weights: Partial<Record<FactorKey, number>>;
    longestWaitSpots: number;
    longestWaitPinned: string[];
    // on a later night of a raid: the players of the night before, whose places came first
    cameBefore?: string[];
  };
  factors: Record<
    string,
    { benched: number; attended: number; of: number; roleShort: boolean }
  >;
  names: Record<string, string>;
}

export interface IExplanation {
  title: string;
  paragraphs: string[];
  numbers: { label: string; value: string }[];
}

export type IStoredCandidate = IStoredRoster["candidates"][number];

export type IStoredFactors = IStoredRoster["factors"][string];
