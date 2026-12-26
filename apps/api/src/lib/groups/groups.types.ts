import { type Role } from "../roles/roles.types";

/*
 * In-game parties of five for one boss. Pure and deterministic.
 * One healer per party first. The others fill parties in order: tanks, melee, hunters, casters, so that players who
 * gain from the same party-wide effects sit together. Inside that order, players who bring such an effect are spread:
 * each party gets one before any party gets a second of the same effect.
 */
export interface IPlaying {
  id: string;
  role: Role;
  cls?: string;
}

export interface IParty {
  number: number;
  members: string[];
  reason: string;
}
