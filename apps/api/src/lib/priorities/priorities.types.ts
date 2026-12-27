import { type FACTORS } from "./priorities.constants";

export type FactorKey = (typeof FACTORS)[number]["key"];

export type Weights = Partial<Record<FactorKey, number>>;

export interface IMinimums {
  gearMin: number | null;
  noShowsAllowed: number | null;
  longestWaitSpots: number;
}

export interface IFactorFacts {
  benched: number; // times benched or sat out recently, from the record
  attended: number; // raids attended in the last 6 weeks
  of: number; // raids recorded in the last 6 weeks
  gear: number | null; // gear score as the game's addons count it, null until we have it
  roleShort: boolean; // the player's role is short for this raid
  logs?: number; // average boss rank from logs, 0 to 1 (see lib/wcl/wcl-map.ts logsFactor); 0 when none
}

/** The lowest and highest known gear score in a pool of players. */
export interface IGearRange {
  lowest: number;
  highest: number;
}
