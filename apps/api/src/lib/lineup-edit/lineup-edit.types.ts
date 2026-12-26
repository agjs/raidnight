import { type Role } from "../roles/roles.types";

export type Slot = Role | "out";

export type Lineup = Record<string, Slot>;

export type PartyPins = Map<string, number>;

// player id to the in-game group a leader chose
export interface IPin {
  role: Slot;
  party: number | null;
}

export interface IEditPlayer {
  id: string;
  name: string;
  cls: string;
  main: Role;
  second: Role | null;
  canSwitch: boolean;
}

/*
 * classes: player id to class, so that groups can seat players by what they bring to a party. Optional: without it
 * groups are made from roles alone.
 */
export interface IState {
  lineup: Lineup;
  partyPins: PartyPins;
  classes?: ReadonlyMap<string, string>;
}

export type Action =
  | { kind: "move"; role: Role }
  | { kind: "bring"; role: Role }
  | { kind: "sit" }
  | { kind: "group"; party: number; swapWith?: string }
  | { kind: "swap"; with: string };

export interface IOption {
  action: Action;
  title: string;
  hint: string;
  breaks: string[];
}
