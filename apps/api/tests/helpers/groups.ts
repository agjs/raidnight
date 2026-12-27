import { groupPlan } from "../../src/lib/groups/groups";
import { modelOf } from "../../src/lib/groups/groups.model";
import { coverRaid } from "../../src/lib/groups/groups.raid";
import {
  type IGroupPlan,
  type IPlaying,
} from "../../src/lib/groups/groups.types";
import { evaluateParty, partyModelOf } from "../../src/lib/groups/groups.value";
import { type Role } from "../../src/lib/roles/roles.types";
import { must } from "./must";

const PARTY = 5;
const MODULUS = 2_147_483_647;
const MULTIPLIER = 48_271;

export const player = (
  id: string,
  role: Role,
  cls: string,
  spec?: string
): IPlaying => ({ id, role, cls, spec });

// A full raid of forty with every class in every role it plays. The id starts with the role's letter.
export const FORTY: readonly IPlaying[] = [
  player("t-warrior-1", "tank", "Warrior"),
  player("t-warrior-2", "tank", "Warrior"),
  player("t-bear", "tank", "Druid"),
  player("t-paladin", "tank", "Paladin"),
  player("h-priest-1", "healer", "Priest"),
  player("h-priest-2", "healer", "Priest"),
  player("h-priest-3", "healer", "Priest"),
  player("h-druid-1", "healer", "Druid"),
  player("h-druid-2", "healer", "Druid"),
  player("h-shaman-1", "healer", "Shaman"),
  player("h-shaman-2", "healer", "Shaman"),
  player("h-paladin-1", "healer", "Paladin"),
  player("h-paladin-2", "healer", "Paladin"),
  player("m-rogue-1", "melee", "Rogue"),
  player("m-rogue-2", "melee", "Rogue"),
  player("m-rogue-3", "melee", "Rogue"),
  player("m-warrior-1", "melee", "Warrior"),
  player("m-warrior-2", "melee", "Warrior"),
  player("m-warrior-3", "melee", "Warrior"),
  player("m-warrior-4", "melee", "Warrior"),
  player("m-shaman-1", "melee", "Shaman"),
  player("m-shaman-2", "melee", "Shaman"),
  player("m-paladin", "melee", "Paladin"),
  player("m-cat", "melee", "Druid"),
  player("r-hunter-1", "ranged", "Hunter"),
  player("r-hunter-2", "ranged", "Hunter"),
  player("r-hunter-3", "ranged", "Hunter"),
  player("r-mage-1", "ranged", "Mage"),
  player("r-mage-2", "ranged", "Mage"),
  player("r-mage-3", "ranged", "Mage"),
  player("r-mage-4", "ranged", "Mage"),
  player("r-mage-5", "ranged", "Mage"),
  player("r-warlock-1", "ranged", "Warlock"),
  player("r-warlock-2", "ranged", "Warlock"),
  player("r-warlock-3", "ranged", "Warlock"),
  player("r-warlock-4", "ranged", "Warlock"),
  player("r-shadow-1", "ranged", "Priest"),
  player("r-shadow-2", "ranged", "Priest"),
  player("r-moonkin", "ranged", "Druid"),
  player("r-elemental", "ranged", "Shaman"),
];

// Twenty of them: two tanks, four healers, six melee, eight ranged.
export const TWENTY: readonly IPlaying[] = FORTY.filter((entry) =>
  [
    "t-warrior-1",
    "t-bear",
    "h-priest-1",
    "h-druid-1",
    "h-shaman-1",
    "h-paladin-1",
    "m-rogue-1",
    "m-rogue-2",
    "m-warrior-1",
    "m-warrior-2",
    "m-shaman-1",
    "m-paladin",
    "r-hunter-1",
    "r-hunter-2",
    "r-mage-1",
    "r-mage-2",
    "r-warlock-1",
    "r-warlock-2",
    "r-shadow-1",
    "r-moonkin",
  ].includes(entry.id)
);

// Twenty-five: the twenty and five more.
export const TWENTY_FIVE: readonly IPlaying[] = FORTY.filter(
  (entry) =>
    TWENTY.includes(entry) ||
    ["t-paladin", "h-priest-2", "m-cat", "r-mage-3", "r-elemental"].includes(
      entry.id
    )
);

// How often each kind of player turns up in a random raid: roughly what a raid of the game looks like.
const POOL: readonly (readonly [Role, string, number])[] = [
  ["tank", "Warrior", 3],
  ["tank", "Druid", 1],
  ["tank", "Paladin", 1],
  ["healer", "Priest", 3],
  ["healer", "Druid", 2],
  ["healer", "Shaman", 2],
  ["healer", "Paladin", 2],
  ["melee", "Rogue", 3],
  ["melee", "Warrior", 4],
  ["melee", "Shaman", 2],
  ["melee", "Paladin", 1],
  ["melee", "Druid", 1],
  ["ranged", "Hunter", 3],
  ["ranged", "Mage", 4],
  ["ranged", "Warlock", 3],
  ["ranged", "Priest", 2],
  ["ranged", "Druid", 1],
  ["ranged", "Shaman", 1],
];

// A raid drawn from POOL. The same seed always gives the same raid; `tag` keeps the ids of two raids apart.
export function randomRaid(size: number, seed: number, tag = "p"): IPlaying[] {
  const total = POOL.reduce((sum, entry) => sum + entry[2], 0);
  let state = seed;

  return Array.from({ length: size }, (_unused, index) => {
    state = (state * MULTIPLIER) % MODULUS;

    let left = state % total;
    const entry = must(
      POOL.find((candidate) => {
        left -= candidate[2];

        return left < 0;
      }),
      "a pool entry"
    );

    return player(
      `${tag}${String(index).padStart(2, "0")}`,
      entry[0],
      entry[1]
    );
  });
}

// The plan with every player kept in the party given: what a seating is worth, as the optimiser counts it.
export function planOfSeating(
  playing: readonly IPlaying[],
  parties: readonly (readonly string[])[]
): IGroupPlan {
  return groupPlan(
    playing,
    new Map(
      parties.flatMap((members, index) =>
        members.map((id) => [id, index + 1] as const)
      )
    ),
    parties.length
  );
}

export const scoreOfSeating = (
  playing: readonly IPlaying[],
  parties: readonly (readonly string[])[]
): number => planOfSeating(playing, parties).score;

// The players named by the bits of `mask`.
function playersOf(mask: number, count: number): number[] {
  return Array.from({ length: count }, (_unused, index) => index).filter(
    (index) => (mask & (1 << index)) !== 0
  );
}

// Every way to pick `count` of `from`, as bit masks.
function picksOf(from: readonly number[], count: number): number[] {
  return count === 0
    ? [0]
    : from.flatMap((first, position) =>
        picksOf(from.slice(position + 1), count - 1).map(
          (rest) => rest | (1 << first)
        )
      );
}

/*
 * The best score any seating of full parties can have, by trying them all: the party of the first player left is
 * chosen in every possible way, and the rest is solved the same way. Players are bits of one number, so it works
 * for up to 20 players, and the size must be a multiple of five.
 */
export function bestScore(playing: readonly IPlaying[]): number {
  const model = modelOf(playing);
  const partyModel = partyModelOf(model, coverRaid(model).taken);
  const values = new Map<number, number>();
  const solved = new Map<number, number>();

  const valueOf = (party: number): number => {
    const known = values.get(party);

    if (known !== undefined) {
      return known;
    }

    const { value } = evaluateParty(
      partyModel,
      playersOf(party, playing.length)
    );

    values.set(party, value);

    return value;
  };

  const solve = (left: number): number => {
    const known = solved.get(left);

    if (left === 0 || known !== undefined) {
      return known ?? 0;
    }

    const players = playersOf(left, playing.length);
    const first = 1 << must(players[0], "the first player left");
    let best = -1;

    for (const mates of picksOf(players.slice(1), PARTY - 1)) {
      const party = first | mates;

      best = Math.max(best, valueOf(party) + solve(left & ~party));
    }

    solved.set(left, best);

    return best;
  };

  return solve((1 << playing.length) - 1);
}
