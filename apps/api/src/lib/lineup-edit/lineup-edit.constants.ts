import { type Role } from "../roles/roles.types";

/*
 * Leader edits to a boss line-up. Pure: the line-up in, the new line-up and the problems it causes out.
 * A change never silently breaks the needs: each option says what it leaves short ("leaves 1 healer of 3
 * needed") and the leader decides. Only things that are impossible (a role the class cannot play, a player
 * who is not there) are refused outright.
 */
export const PARTY_SIZE = 5;

export const ROLE_WORD: Record<Role, string> = {
  tank: "tank",
  healer: "healer",
  melee: "melee",
  ranged: "ranged",
};
