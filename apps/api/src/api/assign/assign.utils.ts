import { type IAssignable } from "./assign.types";
import { type ICharacterRow } from "../raids";
import { listedRoles, playableRoles } from "../../lib/lineup-edit/lineup-edit";
import { ROLE_WORD } from "../../lib/lineup-edit/lineup-edit.constants";
import { type IEditPlayer } from "../../lib/lineup-edit/lineup-edit.types";
import { groupOf } from "../../lib/roles/roles";
import { type Group, type Role } from "../../lib/roles/roles.types";

/*
 * The words and the choices of a leader's sign-up. Pure, so the list a leader picks from, the record, the toast
 * and the player's notice say one thing.
 */
function editPlayerOf(character: ICharacterRow): IEditPlayer {
  return {
    id: character.id,
    name: character.firstName,
    cls: character.cls,
    main: character.mainRole,
    second: character.secondRole,
    canSwitch: character.switchOk,
  };
}

/*
 * The role a player would play in a row of the line-up: one they listed when they listed one there, else the
 * first their class plays there. Without a row it is their main role. Undefined when their class cannot play it.
 */
export function roleIn(
  character: ICharacterRow,
  group: Group | undefined
): Role | undefined {
  const playable = playableRoles(editPlayerOf(character));

  return group === undefined
    ? playable.at(0)
    : playable.find((role) => groupOf(role) === group);
}

/** Whether the role is one the player put down themself. */
export function isListed(character: ICharacterRow, role: Role): boolean {
  return listedRoles(editPlayerOf(character)).includes(role);
}

/** Those who listed the role first, then by name. */
export function orderAssignable(players: IAssignable[]): IAssignable[] {
  return players.toSorted((first, second) =>
    first.listed === second.listed
      ? first.name.localeCompare(second.name)
      : Number(second.listed) - Number(first.listed)
  );
}

/** The notice the player gets. Their card for the raid follows it, with the button to say no. */
export function assignedText(input: {
  by: string;
  raidName: string;
  role: Role;
}): string {
  return `${input.by} signed you up for ${input.raidName} as ${ROLE_WORD[input.role]}. Can't make it? Say so below.`;
}

/** What the leader reads once it is done. */
export function assignedSummary(name: string, role: Role): string {
  return `${name} is in as ${ROLE_WORD[role]} and has been told.`;
}

/** The decision record: a leader signed the player up, and the player can still say no. */
export function assignedRecord(input: {
  name: string;
  by: string;
  raidName: string;
  role: Role;
}): Record<string, unknown> {
  return {
    title: `${input.name} was signed up for ${input.raidName} by ${input.by}`,
    rules: [
      `Signed up by a leader, as ${ROLE_WORD[input.role]}`,
      "The player was told and can still say they can't make it",
    ],
    signedUpBy: input.by,
    role: input.role,
  };
}
