import { rolesOf } from "../classes/classes";
import { partyGroups } from "../groups/groups";
import { playingAs } from "../groups/groups.kit";
import {
  type IGroupCharacter,
  type IParty,
  type IPlaying,
} from "../groups/groups.types";
import { groupOf } from "../roles/roles";
import { type Group, type Needs, type Role } from "../roles/roles.types";
import { PARTY_SIZE } from "./lineup-edit.constants";
import {
  type IEditPlayer,
  type IPin,
  type IProblem,
  type IState,
  type Lineup,
  type PartyPins,
} from "./lineup-edit.types";

const GROUP_NOUN: Record<Group, (count: number) => string> = {
  tank: (count) => (count === 1 ? "tank" : "tanks"),
  healer: (count) => (count === 1 ? "healer" : "healers"),
  damage: () => "damage",
};

const GROUPS: Group[] = ["tank", "healer", "damage"];

// The roles the player put down themself: the main role, and the second one when they said they would switch.
export function listedRoles(player: IEditPlayer): Role[] {
  return [
    ...new Set<Role>([
      player.main,
      ...(player.canSwitch && player.second !== null ? [player.second] : []),
    ]),
  ];
}

/*
 * The roles a leader may put a player in: every role the class can play, whatever the player listed, with the
 * player's own roles first. A role the class cannot play is never one of them.
 */
export function playableRoles(player: IEditPlayer): Role[] {
  const canPlay = rolesOf(player.cls);
  const listed = listedRoles(player).filter((role) => canPlay.includes(role));

  return [...listed, ...canPlay.filter((role) => !listed.includes(role))];
}

// Applies leader pins over an automatic line-up. Pins for players not in the line-up are ignored.
export function withPins(
  auto: Lineup,
  pins: ReadonlyMap<string, IPin>,
  characters?: ReadonlyMap<string, IGroupCharacter>
): IState {
  const pinnedLineup = [...pins].filter(([id]) => id in auto);
  const lineup: Lineup = {
    ...auto,
    ...Object.fromEntries(pinnedLineup.map(([id, pin]) => [id, pin.role])),
  };
  const partyPins: PartyPins = new Map(
    pinnedLineup.flatMap(([id, pin]) =>
      pin.role !== "out" && pin.party !== null ? [[id, pin.party]] : []
    )
  );

  return { lineup, partyPins, characters };
}

// The players of a line-up in the roles they play, each with the spec and talents that go with the role.
export function playingOf(
  lineup: Lineup,
  characters?: ReadonlyMap<string, IGroupCharacter>
): IPlaying[] {
  return Object.entries(lineup).flatMap(([id, slot]) =>
    slot === "out" ? [] : [playingAs(id, slot, characters?.get(id))]
  );
}

// The highest group a playing player has been pinned to: that group stays, even if it has fewer players now.
function highestPin(state: IState): number {
  return playingOf(state.lineup).reduce(
    (top, { id }) => Math.max(top, state.partyPins.get(id) ?? 0),
    0
  );
}

export function partiesOf(state: IState): IParty[] {
  return partyGroups(
    playingOf(state.lineup, state.characters),
    state.partyPins,
    highestPin(state)
  );
}

export function partyCountOf(state: IState): number {
  return Math.max(
    Math.ceil(playingOf(state.lineup).length / PARTY_SIZE),
    highestPin(state)
  );
}

function problemEntries(state: IState, needs: Needs): IProblem[] {
  const playing = playingOf(state.lineup);
  const countOf = (group: Group) =>
    playing.filter((player) => groupOf(player.role) === group).length;

  const shortages = GROUPS.flatMap((group): IProblem[] => {
    const count = countOf(group);

    return count < needs[group]
      ? [
          {
            key: `short:${group}`,
            group,
            party: null,
            size: needs[group] - count,
            text: `leaves ${count} ${GROUP_NOUN[group](count)} of ${needs[group]} needed`,
          },
        ]
      : [];
  });

  const oversized = partiesOf(state).flatMap((party): IProblem[] =>
    party.members.length > PARTY_SIZE
      ? [
          {
            key: `party:${party.number}`,
            group: null,
            party: party.number,
            size: party.members.length - PARTY_SIZE,
            text: `group ${party.number} would have ${party.members.length} players, ${PARTY_SIZE} at most`,
          },
        ]
      : []
  );

  return [...shortages, ...oversized];
}

// What the line-up is short of, and which in-game group is too big. Empty when the boss is fine.
export function problemsOf(state: IState, needs: Needs): string[] {
  return problemEntries(state, needs).map((problem) => problem.text);
}

/*
 * What a change breaks: the problems the line-up has after it that it did not have before, or has worse. A group
 * that was short and is less short after the change is not broken by it.
 */
export function newProblemEntries(
  before: IState,
  after: IState,
  needs: Needs
): IProblem[] {
  const was = new Map(
    problemEntries(before, needs).map((problem) => [problem.key, problem.size])
  );

  return problemEntries(after, needs).filter(
    (problem) => problem.size > (was.get(problem.key) ?? 0)
  );
}

// The same, each as its own line of words.
export function newProblems(
  before: IState,
  after: IState,
  needs: Needs
): string[] {
  return newProblemEntries(before, after, needs).map((problem) => problem.text);
}

// In-game group number of every playing player.
export function groupNumbers(state: IState): Map<string, number> {
  return new Map(
    partiesOf(state).flatMap((party) =>
      party.members.map((id) => [id, party.number] as const)
    )
  );
}

// Players whose slot changed, or whose in-game group changed (whoever chose it). Nobody else is moved by a change.
export function changedIds(before: IState, after: IState): string[] {
  const ids = new Set<string>([
    ...Object.keys(before.lineup),
    ...Object.keys(after.lineup),
  ]);
  const groupsBefore = groupNumbers(before);
  const groupsAfter = groupNumbers(after);

  return [...ids].filter(
    (id) =>
      before.lineup[id] !== after.lineup[id] ||
      groupsBefore.get(id) !== groupsAfter.get(id)
  );
}

/*
 * Pins every playing player (except `except`) to the group they are in now, so that the change cannot shuffle
 * them. Players are only moved by a change that names them.
 */
export function carryGroups(
  was: IState,
  now: IState,
  except: string | null
): IState {
  const current = groupNumbers(was);
  const partyPins: PartyPins = new Map(now.partyPins);

  for (const { id } of playingOf(now.lineup)) {
    const group = current.get(id);

    if (id !== except && group !== undefined) {
      partyPins.set(id, group);
    }
  }

  return { ...now, partyPins };
}
