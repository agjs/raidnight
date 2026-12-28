import { NOT_LISTED, PARTY_SIZE, ROLE_WORD } from "./lineup-edit.constants";
import { applyAction } from "./lineup-edit.actions";
import { EditError } from "./lineup-edit.errors";
import {
  listedRoles,
  newProblems,
  partiesOf,
  partyCountOf,
  playableRoles,
} from "./lineup-edit.state";
import {
  type Action,
  type IEditPlayer,
  type IOption,
  type IState,
  type Slot,
} from "./lineup-edit.types";
import { type Needs, type Role } from "../roles/roles.types";

interface ICandidate {
  action: Action;
  title: string;
  hint: string;
  note: string | null;
}

// The option with what it would newly leave short; null when the action is refused.
function optionFor(
  state: IState,
  players: ReadonlyMap<string, IEditPlayer>,
  needs: Needs,
  id: string,
  candidate: ICandidate
): IOption | null {
  try {
    const next = applyAction(state, players, id, candidate.action);

    return { ...candidate, breaks: newProblems(state, next, needs) };
  } catch (error) {
    if (error instanceof EditError) {
      return null;
    }

    throw error;
  }
}

// The quiet line on an option that puts a player in a role they did not list themself. It never blocks the move.
function noteFor(player: IEditPlayer, role: Role): string | null {
  return listedRoles(player).includes(role) ? null : NOT_LISTED;
}

function bringCandidates(player: IEditPlayer): ICandidate[] {
  return playableRoles(player).map((role) => ({
    action: { kind: "bring", role },
    title: `Bring in as ${ROLE_WORD[role]}`,
    hint: `Plays ${ROLE_WORD[role]} on this boss`,
    note: noteFor(player, role),
  }));
}

function moveCandidates(
  player: IEditPlayer,
  slot: Exclude<Slot, "out">
): ICandidate[] {
  return playableRoles(player)
    .filter((role) => role !== slot)
    .map((role) => ({
      action: { kind: "move", role },
      title: `Move to ${ROLE_WORD[role]}`,
      hint: `Plays ${ROLE_WORD[role]} instead of ${ROLE_WORD[slot]}`,
      note: noteFor(player, role),
    }));
}

// Every other group: a group with room, or a swap with each member of a full one.
function groupCandidates(
  state: IState,
  players: ReadonlyMap<string, IEditPlayer>,
  id: string
): ICandidate[] {
  const groups = partiesOf(state);
  const currentGroup = groups.find((group) =>
    group.members.includes(id)
  )?.number;
  const partyNumbers = Array.from(
    { length: partyCountOf(state) },
    (_unused, index) => index + 1
  );

  return partyNumbers
    .filter((number) => number !== currentGroup)
    .flatMap((number) => {
      const members =
        groups.find((group) => group.number === number)?.members ?? [];

      if (members.length < PARTY_SIZE) {
        const plural = members.length === 1 ? "player" : "players";

        return [
          {
            action: { kind: "group", party: number },
            title: `Move to group ${number}`,
            hint: `Group ${number} has ${members.length} ${plural} now`,
            note: null,
          },
        ];
      }

      return members.flatMap((member) => {
        const other = players.get(member);

        if (other === undefined) {
          return [];
        }

        return [
          {
            action: { kind: "group", party: number, swapWith: member },
            title: `Move to group ${number}, swap with ${other.name}`,
            hint: `Group ${number} is full; ${other.name} goes to group ${String(currentGroup)}`,
            note: null,
          },
        ];
      });
    });
}

function seatedCandidates(
  state: IState,
  players: ReadonlyMap<string, IEditPlayer>,
  id: string,
  player: IEditPlayer,
  slot: Exclude<Slot, "out">
): ICandidate[] {
  return [
    ...moveCandidates(player, slot),
    {
      action: { kind: "sit" },
      title: "Sit out this boss",
      hint: "Leaves the line-up here; the rest stay",
      note: null,
    },
    ...groupCandidates(state, players, id),
  ];
}

// Options for one player on one boss, with what each would leave short. Only the moves that are possible.
export function optionsFor(
  state: IState,
  players: ReadonlyMap<string, IEditPlayer>,
  needs: Needs,
  id: string
): IOption[] {
  const player = players.get(id);
  const slot = state.lineup[id];

  if (player === undefined || slot === undefined) {
    return [];
  }

  const candidates =
    slot === "out"
      ? bringCandidates(player)
      : seatedCandidates(state, players, id, player, slot);

  return candidates.flatMap((candidate) => {
    const option = optionFor(state, players, needs, id, candidate);

    return option === null ? [] : [option];
  });
}

// The swap of two players, as one option; null when it cannot be done.
export function swapOption(
  state: IState,
  players: ReadonlyMap<string, IEditPlayer>,
  needs: Needs,
  firstId: string,
  secondId: string
): IOption | null {
  const first = players.get(firstId);
  const second = players.get(secondId);

  if (first === undefined || second === undefined) {
    return null;
  }

  return optionFor(state, players, needs, firstId, {
    action: { kind: "swap", with: secondId },
    title: `Swap ${first.name} and ${second.name}`,
    hint: "They trade places on this boss",
    note: swapNote(state, first, second),
  });
}

// A swap that puts either player in a role they did not list says whose role it is not.
function swapNote(
  state: IState,
  first: IEditPlayer,
  second: IEditPlayer
): string | null {
  const takes = (player: IEditPlayer, from: IEditPlayer): boolean => {
    const slot = state.lineup[from.id];

    return (
      slot !== undefined &&
      slot !== "out" &&
      !listedRoles(player).includes(slot)
    );
  };

  const unlisted = [
    ...(takes(first, second) ? [first.name] : []),
    ...(takes(second, first) ? [second.name] : []),
  ];

  return unlisted.length === 0
    ? null
    : `Not a role ${unlisted.join(" or ")} listed`;
}
