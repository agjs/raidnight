import { requireAt } from "../collections/require";
import { EPSILON } from "./groups.search.constants";
import { evaluateParty, type IPartyModel } from "./groups.value";

/*
 * The moves the search makes: two parties exchange one player each, or two players each.
 *
 * Players of the same kind are interchangeable, so a party is known by how many of each kind it holds. That count
 * is kept as one whole number, the party's mark: each kind has a weight, and the mark is the sum of the weights of
 * the members. The weights are chosen so that two different sets of kinds never give the same mark, which makes
 * the mark of a party after an exchange a subtraction and an addition.
 */
export interface IParty {
  // player indexes, sorted
  members: number[];
  mark: number;
}

export type Seating = IParty[];

export interface ISwapSearch {
  partyModel: IPartyModel;
  // per player: the weight of the player's kind
  weightOf: readonly number[];
  isMovable: readonly boolean[];
  // mark of a party to its value
  known: Map<number, number>;
  // pairs of marks between which no exchange improves anything
  settled: Set<string>;
  // what each party can give away, worked out once: a party is never changed, only replaced
  givings: WeakMap<IParty, IGiving[]>;
}

interface IGiving {
  players: number[];
  weight: number;
}

const ascending = (left: number, right: number): number => left - right;

export const partyAt = (seating: Seating, index: number): IParty =>
  requireAt(seating, index, "a party");

export function partyOf(search: ISwapSearch, members: number[]): IParty {
  return {
    members: [...members].sort(ascending),
    mark: members.reduce(
      (sum, member) => sum + (search.weightOf[member] ?? 0),
      0
    ),
  };
}

// The value of a party, worked out once for each mark.
export function valueOf(search: ISwapSearch, party: IParty): number {
  const found = search.known.get(party.mark);

  if (found !== undefined) {
    return found;
  }

  const { value } = evaluateParty(search.partyModel, party.members);

  search.known.set(party.mark, value);

  return value;
}

// The party after some of its members left and others joined.
export function exchanged(
  party: IParty,
  leave: IGiving,
  join: IGiving
): IParty {
  return {
    members: [
      ...party.members.filter((member) => !leave.players.includes(member)),
      ...join.players,
    ].sort(ascending),
    mark: party.mark - leave.weight + join.weight,
  };
}

export function givingOf(search: ISwapSearch, players: number[]): IGiving {
  return {
    players,
    weight: players.reduce(
      (sum, player) => sum + (search.weightOf[player] ?? 0),
      0
    ),
  };
}

/*
 * What a party can give away: each member who may move, and each two of them. Of several givings of the same kinds
 * of players only the first is kept.
 */
function givings(search: ISwapSearch, party: IParty): IGiving[] {
  const found = search.givings.get(party);

  if (found !== undefined) {
    return found;
  }

  const free = party.members.filter(
    (member) => search.isMovable[member] === true
  );
  const pairs = free.flatMap((first, position) =>
    free.slice(position + 1).map((second) => [first, second])
  );
  const seen = new Set<number>();
  const result = [...free.map((member) => [member]), ...pairs]
    .map((players) => givingOf(search, players))
    .filter((giving) => {
      const key = giving.weight * 2 + giving.players.length;

      if (seen.has(key)) {
        return false;
      }

      seen.add(key);

      return true;
    });

  search.givings.set(party, result);

  return result;
}

// The value of a party after an exchange, without building the party when its mark is already known.
function valueAfter(
  search: ISwapSearch,
  party: IParty,
  leave: IGiving,
  join: IGiving
): number {
  return (
    search.known.get(party.mark - leave.weight + join.weight) ??
    valueOf(search, exchanged(party, leave, join))
  );
}

// Makes the first exchange between two parties that makes them worth more together. False when there is none.
function exchangeBetween(
  search: ISwapSearch,
  seating: Seating,
  first: number,
  second: number
): boolean {
  const firstNow = partyAt(seating, first);
  const secondNow = partyAt(seating, second);
  const pairKey = `${firstNow.mark}:${secondNow.mark}`;

  if (search.settled.has(pairKey)) {
    return false;
  }

  const worthNow = valueOf(search, firstNow) + valueOf(search, secondNow);
  const fromSecond = givings(search, secondNow);

  for (const leave of givings(search, firstNow)) {
    for (const join of fromSecond) {
      const isSame =
        leave.players.length !== join.players.length ||
        leave.weight === join.weight;

      if (
        !isSame &&
        valueAfter(search, firstNow, leave, join) +
          valueAfter(search, secondNow, join, leave) >
          worthNow + EPSILON
      ) {
        seating[first] = exchanged(firstNow, leave, join);
        seating[second] = exchanged(secondNow, join, leave);

        return true;
      }
    }
  }

  search.settled.add(pairKey);

  return false;
}

/*
 * Exchanges players between two parties for as long as an exchange makes the two worth more together. Only pairs
 * of parties of which one has changed since it was last looked at are looked at again, so it ends when no
 * exchange between any two parties improves the seating.
 */
export function improve(
  search: ISwapSearch,
  seating: Seating,
  changed: ReadonlySet<number>
): void {
  let stale = changed;

  while (stale.size > 0) {
    const fresh = new Set<number>();
    const isDue = (party: number): boolean =>
      stale.has(party) || fresh.has(party);

    for (const first of seating.keys()) {
      for (const second of seating.keys()) {
        while (
          first < second &&
          (isDue(first) || isDue(second)) &&
          exchangeBetween(search, seating, first, second)
        ) {
          fresh.add(first);
          fresh.add(second);
        }
      }
    }

    stale = fresh;
  }
}
