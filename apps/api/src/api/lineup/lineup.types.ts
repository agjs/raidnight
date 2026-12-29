import {
  type IEditPlayer,
  type IPin,
  type IState,
  type Lineup,
} from "../../lib/lineup-edit/lineup-edit.types";
import { type IGroupCharacter } from "../../lib/groups/groups.types";
import { type Group, type Needs, type Role } from "../../lib/roles/roles.types";

export interface IActor {
  id: string;
  name: string;
}

export type Ask =
  | { kind: "move"; role: Role }
  | { kind: "bring"; role: Role }
  | { kind: "sit" }
  | { kind: "group"; party: number; swapWith?: string }
  | { kind: "swap"; with: string }
  | { kind: "clear" };

/*
 * A player dropped on a row of the line-up (tanks, healers, damage). It names no role: the server picks the one
 * the player plays there, and it becomes a move or a bring-in.
 */
export interface IPlace {
  kind: "place";
  group: Group;
}

/*
 * Where a leader puts a player they sign up: the boss they were looking at, the role, and the in-game group when
 * the place was chosen in the groups view.
 */
export interface ISeat {
  bossPosition: number;
  role: Role;
  party?: number | undefined;
}

// An approved boss request: who plays the boss, in which role, and who sits it out for them (null: nobody).
export interface IBossRequestSeat {
  bossId: number;
  characterId: string;
  role: Role;
  replacesCharacterId: string | null;
}

/** Where seating left the player on the chosen boss (null: no place there), and whether the role still has room. */
export interface ISeated {
  role: Role | null;
  openLeft: boolean;
}

export interface IBossInfo {
  id: number;
  position: number;
  name: string;
  needs: Needs;
}

// The raid's line-up editor state, loaded once per request. Every map is keyed by the id named in its comment.
export interface IEditor {
  bosses: IBossInfo[];
  players: Map<string, IEditPlayer>;
  characters: Map<string, IGroupCharacter>; // by character id: what the in-game groups are built from
  userOf: Map<string, string>;
  names: Map<string, string>;
  auto: Map<number, Lineup>; // by boss id: the planner's line-up
  pins: Map<number, Map<string, IPin>>; // by boss id: the leaders' pins
}

/*
 * One change planned over one boss: what the line-up was, what it becomes, who really moved, and the pins
 * to write. Every other player keeps the in-game group they are in, and the pins of every player in the
 * line-up are written, so the planner cannot shuffle them later either.
 */
export interface IPlannedBoss {
  boss: IBossInfo;
  before: IState;
  after: IState;
  changed: string[];
  written: string[];
  pinsBefore: Map<string, IPin>;
  newPins: Map<string, IPin>;
}

/*
 * A change over the boss at `first` and, with `later`, every boss after it. `skipped` names the later bosses
 * where the change cannot be made.
 */
export interface IPlan {
  perBoss: IPlannedBoss[];
  skipped: string[];
  // the names of the skipped bosses alone, for the one line that says where the change is not made
  skippedBosses: string[];
}

export interface IChangeResult {
  // the change in one line, for the toast: who does what on how many bosses, and what that leaves short
  summary: string;
  changed: { characterId: string; name: string }[];
  breaks: string[];
  skipped: string[];
  undo: IUndoEntry[];
}

// A pin as it was before a change, so the change can be undone: null means the planner's choice.
export interface IUndoEntry {
  bossPosition: number;
  characterId: string;
  pin: IPin | null;
}

// One line of the record and one notice for an affected player.
export interface IChangeNotice {
  characterId: string;
  title: string;
  rules: string[];
  // the change in a few words for the player's notice: "moved from tank to healer on 8 bosses"
  notice: string;
}

// A pin to write on one boss for one player; a null pin removes the pin.
export interface IPinWrite {
  bossId: number;
  characterId: string;
  pin: IPin | null;
}
