import { requireAt } from "../collections/require";
import { byId } from "../ids/ids";
import { isCaster, partyBuff } from "./groups.buffs";
import { ORDER, SIZE } from "./groups.constants";
import { type IPlaying } from "./groups.types";

/*
 * The steps that seat players in parties. Each step reads the parties as the earlier steps left them, so the order
 * of the calls in groups.ts is part of the result.
 */

export function byRoleThenId(left: IPlaying, right: IPlaying): number {
  const roleDifference = ORDER[left.role] - ORDER[right.role];

  return roleDifference === 0 ? byId(left.id, right.id) : roleDifference;
}

const indicesOf = (count: number): number[] =>
  Array.from({ length: count }, (_unused, index) => index);

const zeros = (count: number): number[] => indicesOf(count).map(() => 0);

// A count for one party; every party index in this file is below the party count.
const countAt = (counts: number[], index: number): number =>
  requireAt(counts, index, "a party count");

// The index preferred by `isBetter` among `indices`, the earliest one on a tie; undefined when there are none.
function bestIndex(
  indices: number[],
  isBetter: (candidate: number, current: number) => boolean
): number | undefined {
  return indices.reduce<number | undefined>(
    (best, candidate) =>
      best === undefined || isBetter(candidate, best) ? candidate : best,
    undefined
  );
}

function hasBuff(parties: IPlaying[][], index: number, buff: string): boolean {
  return requireAt(parties, index, "a party").some(
    (player) => partyBuff(player) === buff
  );
}

// Pinned players go to their party first. A pin the party count does not allow is never reached here.
export function placePinned(
  players: IPlaying[],
  partyOf: (player: IPlaying) => number | null,
  parties: IPlaying[][]
): void {
  for (const player of players) {
    const index = partyOf(player);

    if (index !== null) {
      requireAt(parties, index, "a party").push(player);
    }
  }
}

// Each free healer takes a seat in the party with the fewest healers (counting seats) that still has room.
export function seatHealers(
  parties: IPlaying[][],
  healers: IPlaying[]
): number[] {
  const healersIn = parties.map(
    (members) => members.filter((player) => player.role === "healer").length
  );
  const seats = zeros(parties.length);

  for (const _healer of healers) {
    const open = indicesOf(parties.length).filter(
      (index) =>
        requireAt(parties, index, "a party").length + countAt(seats, index) <
        SIZE
    );
    const load = (index: number) =>
      countAt(healersIn, index) + countAt(seats, index);
    const target = bestIndex(
      open,
      (candidate, current) => load(candidate) < load(current)
    );

    seats[target ?? 0] = countAt(seats, target ?? 0) + 1;
  }

  return seats;
}

// The places each party gets for one lane, given the players already seated and the seats still open.
function laneSlots(
  total: number,
  parties: IPlaying[][],
  seats: number[]
): number[] {
  const slots = zeros(parties.length);
  let left = total;

  for (const index of indicesOf(parties.length)) {
    if (left === 0) {
      break;
    }

    const room =
      SIZE -
      requireAt(parties, index, "a party").length -
      countAt(seats, index);
    const take = Math.min(Math.max(room, 0), left);

    slots[index] = take;
    left -= take;
  }

  /* More players than places only happens when pins overfill a party. */
  slots[0] = countAt(slots, 0) + left;

  return slots;
}

/*
 * The players of one lane. Those who bring a party effect go to the party with the most places that lacks it;
 * the rest fill the places still open.
 */
export function placeLane(
  members: IPlaying[],
  parties: IPlaying[][],
  seats: number[]
): void {
  const slots = laneSlots(members.length, parties, seats);
  const placedIds = new Set<string>();

  const put = (player: IPlaying, index: number) => {
    requireAt(parties, index, "a party").push(player);
    slots[index] = countAt(slots, index) - 1;
    placedIds.add(player.id);
  };

  for (const player of members) {
    const buff = partyBuff(player);

    if (buff === null) {
      continue;
    }

    const target = bestIndex(
      indicesOf(parties.length).filter(
        (index) => countAt(slots, index) > 0 && !hasBuff(parties, index, buff)
      ),
      (candidate, current) =>
        countAt(slots, candidate) > countAt(slots, current)
    );

    if (target !== undefined) {
      put(player, target);
    }
  }

  for (const player of members.filter((member) => !placedIds.has(member.id))) {
    const index = slots.findIndex((open) => open > 0);

    put(player, index < 0 ? 0 : index);
  }
}

// Healers into their seats. A healer who brings a party effect sits where it is missing and where there are most casters.
export function sitHealers(
  healers: IPlaying[],
  parties: IPlaying[][],
  seats: number[]
): void {
  const casters = (index: number) =>
    requireAt(parties, index, "a party").filter(isCaster).length;

  const seatOrder = (pick: (candidate: number, current: number) => boolean) =>
    bestIndex(
      indicesOf(parties.length).filter((index) => countAt(seats, index) > 0),
      pick
    ) ?? 0;

  const sit = (player: IPlaying, index: number) => {
    requireAt(parties, index, "a party").push(player);
    seats[index] = countAt(seats, index) - 1;
  };

  const bringers = healers.flatMap((player) => {
    const buff = partyBuff(player);

    return buff === null ? [] : [{ player, buff }];
  });

  for (const { player, buff } of bringers) {
    const effectScore = (index: number) =>
      (hasBuff(parties, index, buff) ? 0 : 1) * 10 + casters(index);

    sit(
      player,
      seatOrder(
        (candidate, current) => effectScore(candidate) > effectScore(current)
      )
    );
  }

  for (const player of healers.filter((healer) => partyBuff(healer) === null)) {
    sit(
      player,
      seatOrder(() => false)
    );
  }
}
