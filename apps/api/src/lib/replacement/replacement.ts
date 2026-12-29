import { byId } from "../ids/ids";
import {
  type Candidate,
  type IReshuffle,
  type Timing,
} from "./replacement.types";
import { groupOf } from "../roles/roles";
import { ROLES } from "../roles/roles.constants";
import { type Group, type Role } from "../roles/roles.types";

/*
 * The role a place opens for: the one the leaver played on the most bosses (the earliest boss on a tie), as the
 * line-up stood with the leaders' moves on it. A leaver who played no boss leaves their main role open.
 */
export function heldRole(slots: readonly (Role | "out")[], main: Role): Role {
  const played = slots.filter((slot) => slot !== "out");
  const countOf = (role: Role) => played.filter((slot) => slot === role).length;

  return (
    played.reduce<Role | null>(
      (best, role) =>
        best === null || countOf(role) > countOf(best) ? role : best,
      null
    ) ?? main
  );
}

// The role a player takes in a group: their main role when it is in the group, else a second role they may switch to.
export function roleInGroup(
  player: { mainRole: Role; secondRole: Role | null; switchOk: boolean },
  group: Group
): Role | null {
  if (groupOf(player.mainRole) === group) {
    return player.mainRole;
  }

  return player.switchOk &&
    player.secondRole !== null &&
    groupOf(player.secondRole) === group
    ? player.secondRole
    : null;
}

// Every role of the group a role belongs to: one open place is offered across them (melee and ranged are one group).
export function rolesLike(role: Role): Role[] {
  return ROLES.filter((other) => groupOf(other) === groupOf(role));
}

// Candidates who may be offered the spot, in the order they are asked.
export function orderCandidates(all: Candidate[]): Candidate[] {
  return all.filter(canBeOffered).sort(compareCandidates);
}

function compareCandidates(first: Candidate, second: Candidate): number {
  if (first.tier !== second.tier) {
    return first.tier - second.tier;
  }

  if (first.score !== second.score) {
    return second.score - first.score;
  }

  return byId(first.id, second.id);
}

function canBeOffered(candidate: Candidate): boolean {
  return (
    candidate.answer !== "out" && candidate.canPlay && candidate.meetsMinimums
  );
}

// How the offer goes out, given the hours left before the raid and the two settings.
export function timingFor(
  hoursUntilStart: number,
  hoursAnswer: number,
  minutesAnswer: number
): Timing {
  if (hoursUntilStart > 24) {
    return { mode: "one", count: 1, minutes: hoursAnswer * 60 };
  }

  if (hoursUntilStart > 1) {
    return { mode: "one", count: 1, minutes: minutesAnswer };
  }

  return { mode: "top", count: 3, minutes: minutesAnswer };
}

interface IRostered {
  id: string;
  main: Role;
  second: Role | null;
  canSwitch: boolean;
}

/*
 * A rostered dual-spec player who may switch into the open group, from a group with spare players.
 * Returns the move and the role the opening becomes (the role the mover leaves).
 */
export function reshuffleFor(input: {
  openRole: Role;
  rostered: IRostered[];
  needs: Record<Group, number>;
  countOf: (group: Group) => number;
  droppedId: string;
}): IReshuffle | null {
  const openGroup = groupOf(input.openRole);

  for (const player of input.rostered) {
    const move = reshuffleMove(player, input, openGroup);

    if (move !== null) {
      return move;
    }
  }

  return null;
}

function reshuffleMove(
  player: IRostered,
  input: {
    needs: Record<Group, number>;
    countOf: (group: Group) => number;
    droppedId: string;
  },
  openGroup: Group
): IReshuffle | null {
  if (
    player.id === input.droppedId ||
    !player.canSwitch ||
    player.second === null
  ) {
    return null;
  }

  if (groupOf(player.second) !== openGroup) {
    return null;
  }

  const fromGroup = groupOf(player.main);

  if (
    fromGroup === openGroup ||
    input.countOf(fromGroup) <= input.needs[fromGroup]
  ) {
    return null;
  }

  return {
    moveId: player.id,
    from: player.main,
    to: player.second,
    openRole: player.main,
  };
}
