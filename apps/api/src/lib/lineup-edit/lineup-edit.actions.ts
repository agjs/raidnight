import { requireValue } from "../collections/require";
import { PARTY_SIZE, ROLE_WORD } from "./lineup-edit.constants";
import { EditError } from "./lineup-edit.errors";
import {
  groupNumbers,
  partiesOf,
  partyCountOf,
  playableRoles,
} from "./lineup-edit.state";
import {
  type Action,
  type IEditPlayer,
  type IState,
  type Lineup,
  type PartyPins,
  type Slot,
} from "./lineup-edit.types";
import { type Role } from "../roles/roles.types";

// The line-up and pins as one action is writing them; thrown away when the action is refused.
interface IDraft {
  lineup: Lineup;
  partyPins: PartyPins;
}

function requirePlayable(player: IEditPlayer, role: Role): void {
  if (!playableRoles(player).includes(role)) {
    throw new EditError(`${player.name} cannot play ${ROLE_WORD[role]}`);
  }
}

function moveTo(
  draft: IDraft,
  id: string,
  player: IEditPlayer,
  slot: Slot,
  role: Role
): void {
  if (slot === "out") {
    throw new EditError(`${player.name} is sitting out: bring them in instead`);
  }

  requirePlayable(player, role);

  if (slot === role) {
    throw new EditError(`${player.name} already plays ${ROLE_WORD[role]}`);
  }

  draft.lineup[id] = role;
}

function bringIn(
  draft: IDraft,
  id: string,
  player: IEditPlayer,
  slot: Slot,
  role: Role
): void {
  if (slot !== "out") {
    throw new EditError(`${player.name} is already in the line-up`);
  }

  requirePlayable(player, role);
  draft.lineup[id] = role;
}

function sitOut(
  draft: IDraft,
  id: string,
  player: IEditPlayer,
  slot: Slot
): void {
  if (slot === "out") {
    throw new EditError(`${player.name} is already sitting out`);
  }

  draft.lineup[id] = "out";
  draft.partyPins.delete(id);
}

// A full group takes the mover only in exchange for one named member, who goes to the mover's group.
function moveToGroup(
  draft: IDraft,
  state: IState,
  id: string,
  player: IEditPlayer,
  slot: Slot,
  party: number,
  swapWith: string | undefined
): void {
  if (slot === "out") {
    throw new EditError(`${player.name} is sitting out, so has no group`);
  }

  const count = partyCountOf(state);

  if (!Number.isInteger(party) || party < 1 || party > count) {
    throw new EditError(`there is no group ${party}`);
  }

  const current = groupNumbers(state).get(id);
  const members =
    partiesOf(state).find((group) => group.number === party)?.members ?? [];

  if (members.length < PARTY_SIZE) {
    if (swapWith !== undefined) {
      throw new EditError(`group ${party} is not full: no swap needed`);
    }
  } else {
    if (swapWith === undefined) {
      throw new EditError(
        `group ${party} is full: pick who swaps with ${player.name}`
      );
    }

    if (!members.includes(swapWith) || current === undefined) {
      throw new EditError(`that player is not in group ${party}`);
    }

    draft.partyPins.set(swapWith, current);
  }

  draft.partyPins.set(id, party);
}

function swapPlaces(
  draft: IDraft,
  state: IState,
  players: ReadonlyMap<string, IEditPlayer>,
  id: string,
  player: IEditPlayer,
  slot: Slot,
  otherId: string
): void {
  const other = players.get(otherId);

  if (
    other === undefined ||
    other.id === id ||
    state.lineup[otherId] === undefined
  ) {
    throw new EditError("pick another player in this raid");
  }

  const theirs = requireValue(
    state.lineup[otherId],
    "the slot of the other player"
  );

  if (slot === "out" && theirs === "out") {
    throw new EditError("both are sitting out");
  }

  if (slot !== "out" && !playableRoles(other).includes(slot)) {
    throw new EditError(`${other.name} cannot play ${ROLE_WORD[slot]}`);
  }

  if (theirs !== "out") {
    requirePlayable(player, theirs);
  }

  draft.lineup[id] = theirs;
  draft.lineup[otherId] = slot;
}

// The new state after one action. Throws EditError when the action cannot be done at all.
export function applyAction(
  state: IState,
  players: ReadonlyMap<string, IEditPlayer>,
  id: string,
  action: Action
): IState {
  const player = players.get(id);

  if (player === undefined) {
    throw new EditError("no such player on this boss");
  }

  const slot = state.lineup[id];

  if (slot === undefined) {
    throw new EditError(`${player.name} is not in this raid`);
  }

  const draft: IDraft = {
    lineup: { ...state.lineup },
    partyPins: new Map(state.partyPins),
  };

  switch (action.kind) {
    case "move":
      moveTo(draft, id, player, slot, action.role);
      break;
    case "bring":
      bringIn(draft, id, player, slot, action.role);
      break;
    case "sit":
      sitOut(draft, id, player, slot);
      break;
    case "group":
      moveToGroup(
        draft,
        state,
        id,
        player,
        slot,
        action.party,
        action.swapWith
      );
      break;
    case "swap":
      swapPlaces(draft, state, players, id, player, slot, action.with);
      break;
  }

  return { ...state, lineup: draft.lineup, partyPins: draft.partyPins };
}
