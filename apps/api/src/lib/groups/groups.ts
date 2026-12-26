import { laneOf, partyBuff } from "./groups.buffs";
import { SIZE } from "./groups.constants";
import {
  byRoleThenId,
  placeLane,
  placePinned,
  seatHealers,
  sitHealers,
} from "./groups.placement";
import { type IPlaying, type IParty } from "./groups.types";
import { type Role } from "../roles/roles.types";

export { partyBuff };

const LANES = [0, 1, 2, 3];

const countPhrase = (count: number, one: string, many: string): string =>
  count === 0 ? "" : `${count} ${count === 1 ? one : many}`;

// "2 tanks, 1 healer, 2 melee": the roles in a party, in the order the reason lists them.
function countsOf(members: IPlaying[]): string {
  const countOf = (role: Role) =>
    members.filter((member) => member.role === role).length;

  return [
    countPhrase(countOf("tank"), "tank", "tanks"),
    countPhrase(countOf("healer"), "healer", "healers"),
    countPhrase(countOf("melee"), "melee", "melee"),
    countPhrase(countOf("ranged"), "ranged", "ranged"),
  ]
    .filter((phrase) => phrase !== "")
    .join(", ");
}

function buffsOf(members: IPlaying[]): string[] {
  const buffs = members.map((member) => partyBuff(member));

  return [...new Set(buffs.filter((buff): buff is string => buff !== null))];
}

function partyOf(members: IPlaying[], number: number): IParty {
  const counts = countsOf(members);
  const buffs = buffsOf(members);

  return {
    number,
    members: members.map((member) => member.id),
    reason: buffs.length === 0 ? counts : `${counts} · ${buffs.join(", ")}`,
  };
}

/*
 * pinned: party numbers a leader chose (player id to party number). A pin to a party that does not exist
 * for this many players is ignored. Pinned players go to their party first; the rest are placed as above.
 * minParties: at least this many parties, so that a group a leader chose stays a group when players leave it.
 */
export function partyGroups(
  playing: readonly IPlaying[],
  pinned: ReadonlyMap<string, number> = new Map(),
  minParties = 0
): IParty[] {
  if (playing.length === 0) {
    return [];
  }

  const count = Math.max(Math.ceil(playing.length / SIZE), minParties);
  const sorted = [...playing].sort(byRoleThenId);
  const parties: IPlaying[][] = Array.from({ length: count }, () => []);

  const pinnedPartyOf = (player: IPlaying): number | null => {
    const number = pinned.get(player.id);

    return number !== undefined && number >= 1 && number <= count
      ? number - 1
      : null;
  };

  placePinned(sorted, pinnedPartyOf, parties);

  const free = sorted.filter((player) => pinnedPartyOf(player) === null);
  const healers = free.filter((player) => player.role === "healer");
  const others = free.filter((player) => player.role !== "healer");

  const seats = seatHealers(parties, healers);

  for (const lane of LANES) {
    placeLane(
      others.filter((player) => laneOf(player) === lane),
      parties,
      seats
    );
  }

  sitHealers(healers, parties, seats);

  return parties.map((members, index) =>
    partyOf([...members].sort(byRoleThenId), index + 1)
  );
}
