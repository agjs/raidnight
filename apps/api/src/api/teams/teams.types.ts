import { type ICharacterRow, type RaidRow, type TeamLetter } from "../raids";
import { type Group, type Role } from "../../lib/roles/roles.types";

/** How the sign-ups are shared when a raid is split: one team filled first, both the same size, or by hand. */
export type SplitMode = "fill" | "even" | "hand";

export interface ISplitInput {
  mode: SplitMode;
  // when Team B raids; left out: at the same time as Team A
  startsAt?: number | null | undefined;
  // who leads Team B; left out: whoever leads Team A, until someone is named
  leaderCharacterId?: string | null | undefined;
  // ask the members who can fill Team B's open places
  ask?: boolean | undefined;
}

/** A sign-up as the split needs to know it. */
export interface ISplitPlayer {
  id: string;
  group: Group;
}

/** Where a player stands in a raid with two teams: in one of them, or on standby beside them. */
export interface ISpot {
  letter: TeamLetter;
  aside: boolean;
}

export type MoveTarget = TeamLetter | "aside";

export interface IMoveInput {
  characterId: string;
  to: MoveTarget;
  // the role of the place they are put in; left out: the one they play now
  group?: Group | undefined;
  // the player whose place they take, who gets theirs
  swapWith?: string | undefined;
}

/** A player on the way from one spot to another. */
export interface IMove {
  character: ICharacterRow;
  from: ISpot;
  to: ISpot;
  // the role they keep or were given
  role: Role;
}

export interface ITeamActor {
  id: string;
  displayName: string;
}

export interface ITeamPlayer {
  characterId: string;
  name: string;
  cls: string;
  role: Role;
  tentative: boolean;
  you: boolean;
}

export interface ITransfer {
  from: RaidRow;
  to: RaidRow;
  character: Pick<ICharacterRow, "id" | "userId">;
  aside: boolean;
  now: number;
}

/** A split that is stored: both raids, and who went where. */
export interface ISplitMade {
  raid: RaidRow;
  made: RaidRow;
  players: readonly ICharacterRow[];
  inA: ReadonlySet<string>;
  inB: readonly ICharacterRow[];
  hand: boolean;
  ask: boolean;
}
