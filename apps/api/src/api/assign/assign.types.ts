import { type Group, type Role } from "../../lib/roles/roles.types";

/** The leader who signs a player up. */
export interface IAssignActor {
  id: string;
  displayName: string;
}

/** The place the leader chose: the boss on screen, the row of the line-up, and the in-game group if one was chosen. */
export interface IAssignPlace {
  bossPosition: number;
  // the row of the line-up; without one the player plays their own main role
  group?: Group | undefined;
  party?: number | undefined;
  // the player might come: their yes is marked tentative
  tentative?: boolean | undefined;
}

/** A member a leader can put in the place, with the role they would play there. */
export interface IAssignable {
  characterId: string;
  name: string;
  cls: string;
  role: Role;
  // whether that role is one the player listed themself
  listed: boolean;
}

export interface IAssignResult {
  ok: true;
  // the role the player plays on the chosen boss
  role: Role;
  // the change in one line, as the toast says it
  summary: string;
}
