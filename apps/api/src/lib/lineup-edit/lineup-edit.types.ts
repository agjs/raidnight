import { type IGroupCharacter } from "../groups/groups.types";
import { type Group, type Role } from "../roles/roles.types";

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
 * characters: player id to class, specs and talents, so that groups can seat players by what they bring to a party.
 * Optional: without it groups are made from roles alone.
 */
export interface IState {
  lineup: Lineup;
  partyPins: PartyPins;
  characters?: ReadonlyMap<string, IGroupCharacter>;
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
  // one quiet line the leader should know before choosing, or null: the role is not one the player listed
  note: string | null;
  breaks: string[];
}

/*
 * One thing wrong with a line-up: a group short of players (`group`), or an in-game group that is too big
 * (`party`). `size` is how bad it is (players missing, or players too many), so two line-ups can be compared.
 */
export interface IProblem {
  key: string;
  group: Group | null;
  party: number | null;
  size: number;
  text: string;
}
