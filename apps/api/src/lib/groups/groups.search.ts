import { requireAt } from "../collections/require";
import { SIZE } from "./groups.constants";
import { type IModel } from "./groups.model";
import {
  EPSILON,
  HASH_MULTIPLIER,
  KICKS,
  KICK_SWAPS,
  RANDOM_MODULUS,
  RANDOM_MULTIPLIER,
} from "./groups.search.constants";
import {
  exchanged,
  givingOf,
  improve,
  partyAt,
  partyOf,
  valueOf,
  type ISwapSearch,
  type Seating,
} from "./groups.swaps";
import { kindsOf, type IPartyModel } from "./groups.value";

/*
 * Seats the players: pinned ones where a leader put them, the others so that the parties are worth the most.
 * The result is a list of parties, each a sorted list of player indexes of the model.
 */
export interface ISeatingInput {
  model: IModel;
  partyModel: IPartyModel;
  // the party index a leader chose for a player, or null
  pinnedTo: (index: number) => number | null;
  count: number;
}

interface ISearch extends ISwapSearch {
  movable: number[];
}

/*
 * The weight of each player's kind. A kind's weight is the product of (players of the kind + 1) over the kinds
 * before it, so the weights of a party's members add up to a number that names the kinds in it and nothing else.
 * Null when the line-up is too large for that number to be exact, which no raid of the game is.
 */
function weightsOf(kindOf: readonly number[]): number[] | null {
  const counts: number[] = [];

  for (const kind of kindOf) {
    counts[kind] = (counts[kind] ?? 0) + 1;
  }

  const weights: number[] = [];
  let next = 1;

  for (const count of counts) {
    weights.push(next);
    next *= count + 1;
  }

  return next > Number.MAX_SAFE_INTEGER
    ? null
    : kindOf.map((kind) => requireAt(weights, kind, "a weight"));
}

// The first seating: pinned players in their parties, then everyone else in line-up order, each party filled in turn.
function firstSeating(input: ISeatingInput): number[][] {
  const seating: number[][] = Array.from({ length: input.count }, () => []);
  const free: number[] = [];

  for (const { index } of input.model.players) {
    const party = input.pinnedTo(index);

    if (party === null) {
      free.push(index);
    } else {
      requireAt(seating, party, "a party").push(index);
    }
  }

  const rooms = seating.map((members) => Math.max(SIZE - members.length, 0));
  let party = 0;

  for (const index of free) {
    while (party < input.count - 1 && requireAt(rooms, party, "a room") === 0) {
      party += 1;
    }

    rooms[party] = requireAt(rooms, party, "a room") - 1;
    requireAt(seating, party, "a party").push(index);
  }

  return seating.map((members) => members.sort((left, right) => left - right));
}

const scoreOf = (search: ISearch, seating: Seating): number =>
  seating.reduce((sum, party) => sum + valueOf(search, party), 0);

// A number from the line-up itself: the same players and pins always start the random choices at the same place.
function seedOf(input: ISeatingInput): number {
  const text = input.model.players
    .map(
      (seated) => `${seated.signature}:${String(input.pinnedTo(seated.index))}`
    )
    .join(";");
  let seed = 1;

  for (const character of text) {
    seed =
      (seed * HASH_MULTIPLIER + (character.codePointAt(0) ?? 0)) %
      RANDOM_MODULUS;
  }

  return seed === 0 ? 1 : seed;
}

function randomFrom(seed: number): (below: number) => number {
  let state = seed;

  return (below) => {
    state = (state * RANDOM_MULTIPLIER) % RANDOM_MODULUS;

    return state % below;
  };
}

// A few random swaps between parties, to leave a seating that exchanges cannot improve. Returns the parties touched.
function shake(
  search: ISearch,
  seating: Seating,
  random: (below: number) => number
): Set<number> {
  const touched = new Set<number>();
  const pick = (): number =>
    requireAt(search.movable, random(search.movable.length), "a player");
  const partyWith = (player: number): number =>
    seating.findIndex((party) => party.members.includes(player));

  for (let swap = 0; swap < KICK_SWAPS; swap += 1) {
    const first = pick();
    const second = pick();
    const firstParty = partyWith(first);
    const secondParty = partyWith(second);

    if (firstParty !== secondParty) {
      const leave = givingOf(search, [first]);
      const join = givingOf(search, [second]);

      seating[firstParty] = exchanged(
        partyAt(seating, firstParty),
        leave,
        join
      );
      seating[secondParty] = exchanged(
        partyAt(seating, secondParty),
        join,
        leave
      );
      touched.add(firstParty);
      touched.add(secondParty);
    }
  }

  return touched;
}

// Which of two lists of numbers comes first, read from the left like words in a dictionary.
function byNumbers(left: readonly number[], right: readonly number[]): number {
  const differs = left.findIndex((value, index) => value !== right[index]);

  return differs < 0
    ? left.length - right.length
    : (left[differs] ?? 0) - (right[differs] ?? Number.MAX_SAFE_INTEGER);
}

/*
 * Parties nobody was pinned to, and of the same size, are interchangeable: they are numbered by the kinds of
 * players in them, in line-up order, so the party with the tanks is the first of them.
 */
function numbered(
  input: ISeatingInput,
  rankOf: readonly number[],
  seating: number[][]
): number[][] {
  const isLoose = (members: readonly number[]): boolean =>
    members.every((member) => input.pinnedTo(member) === null);
  const ranksOf = (members: readonly number[]): number[] =>
    members
      .map((member) => rankOf[member] ?? member)
      .sort((left, right) => left - right);
  const sizes = [
    ...new Set(seating.filter(isLoose).map((members) => members.length)),
  ];
  const result = [...seating];

  for (const size of sizes) {
    const places = seating.flatMap((members, party) =>
      isLoose(members) && members.length === size ? [party] : []
    );
    const ordered = places
      .map((party) => requireAt(seating, party, "a party"))
      .sort((left, right) => byNumbers(ranksOf(left), ranksOf(right)));

    for (const [position, party] of places.entries()) {
      result[party] = requireAt(ordered, position, "a party");
    }
  }

  return result;
}

/*
 * The seating as it is shown. Players of one kind are interchangeable, so which of them sits where is not for the
 * search to say: the parties are numbered first, then the players of each kind who may move take the seats of
 * their kind in line-up order, the first of them in the lowest party.
 */
function tidied(
  input: ISeatingInput,
  kindOf: readonly number[],
  seating: number[][]
): number[][] {
  const rankOf = kindOf.map((kind) => kindOf.indexOf(kind));
  const isFree = (member: number): boolean => input.pinnedTo(member) === null;
  const ordered = numbered(input, rankOf, seating);
  const result = ordered.map((members) =>
    members.filter((member) => !isFree(member))
  );

  for (const kind of new Set(kindOf)) {
    const ofKind = (member: number): boolean =>
      isFree(member) && kindOf[member] === kind;
    const seats = ordered.flatMap((members, party) =>
      members.filter(ofKind).map(() => party)
    );
    const players = kindOf.flatMap((_unused, member) =>
      ofKind(member) ? [member] : []
    );

    for (const [position, member] of players.entries()) {
      requireAt(result, requireAt(seats, position, "a seat"), "a party").push(
        member
      );
    }
  }

  return result.map((members) => members.sort((left, right) => left - right));
}

/*
 * The first seating, then exchanges until none improves it, then KICKS times: shake the best seating so far,
 * exchange until nothing improves, and keep the result when it is better.
 */
function searched(search: ISearch, first: number[][], seed: number): Seating {
  let best = first.map((members) => partyOf(search, members));

  improve(search, best, new Set(best.keys()));

  let bestScore = scoreOf(search, best);
  const random = randomFrom(seed);

  for (let kick = 0; kick < KICKS; kick += 1) {
    const next = [...best];

    improve(search, next, shake(search, next, random));

    const score = scoreOf(search, next);

    if (score > bestScore + EPSILON) {
      best = next;
      bestScore = score;
    }
  }

  return best;
}

export function seatPlayers(input: ISeatingInput): number[][] {
  const first = firstSeating(input);
  const kindOf = kindsOf(input.partyModel);
  const weightOf = weightsOf(kindOf);
  const isMovable = input.model.players.map(
    (seated) => input.pinnedTo(seated.index) === null
  );
  const movable = isMovable.flatMap((free, index) => (free ? [index] : []));

  if (weightOf === null || movable.length < 2 || input.count < 2) {
    return tidied(input, kindOf, first);
  }

  const search: ISearch = {
    partyModel: input.partyModel,
    weightOf,
    isMovable,
    movable,
    known: new Map(),
    settled: new Set(),
    givings: new WeakMap(),
  };

  return tidied(
    input,
    kindOf,
    searched(search, first, seedOf(input)).map((party) => party.members)
  );
}
