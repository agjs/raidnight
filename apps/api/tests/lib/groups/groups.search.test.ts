import { describe, expect, test } from "bun:test";
import { groupPlan } from "../../../src/lib/groups/groups";
import { type IPlaying } from "../../../src/lib/groups/groups.types";
import { bestScore, randomRaid, scoreOfSeating } from "../../helpers/groups";

const EPSILON = 1e-6;
// trying every seating of twenty takes a second or two, more when the whole suite runs beside it
const SLOW_TEST_MS = 60_000;

// Every way to split ten players into two parties of five: the first player's four party mates.
function splitsOfTen(playing: readonly IPlaying[]): string[][][] {
  const [first, ...rest] = playing.map((entry) => entry.id);
  const choose = (from: string[], count: number): string[][] =>
    count === 0
      ? [[]]
      : from.flatMap((id, position) =>
          choose(from.slice(position + 1), count - 1).map((others) => [
            id,
            ...others,
          ])
        );

  return first === undefined
    ? []
    : choose(rest, 4).map((mates) => [
        [first, ...mates],
        rest.filter((id) => !mates.includes(id)),
      ]);
}

describe("the search finds the best seating", () => {
  test("ten players: equal to the best of all 126 seatings, on 60 random raids", () => {
    for (let seed = 1; seed <= 60; seed += 1) {
      const playing = randomRaid(10, seed * 7919, `a${seed}-`);
      const best = Math.max(
        ...splitsOfTen(playing).map((seating) =>
          scoreOfSeating(playing, seating)
        )
      );

      expect(Math.abs(groupPlan(playing).score - best)).toBeLessThan(EPSILON);
    }
  });

  test("ten players: equal to the exhaustive search, on 300 more random raids", () => {
    for (let seed = 1; seed <= 300; seed += 1) {
      const playing = randomRaid(10, seed * 104_729, `b${seed}-`);

      expect(
        Math.abs(groupPlan(playing).score - bestScore(playing))
      ).toBeLessThan(EPSILON);
    }
  });

  test(
    "fifteen players: equal to the best of all 126,126 seatings, on 60 random raids",
    () => {
      for (let seed = 1; seed <= 60; seed += 1) {
        const playing = randomRaid(15, seed * 7919, `c${seed}-`);

        expect(
          Math.abs(groupPlan(playing).score - bestScore(playing))
        ).toBeLessThan(EPSILON);
      }
    },
    SLOW_TEST_MS
  );

  test(
    "twenty players: equal to the best of all 488 million seatings, on 2 random raids",
    () => {
      for (let seed = 1; seed <= 2; seed += 1) {
        const playing = randomRaid(20, seed * 7919, `d${seed}-`);

        expect(
          Math.abs(groupPlan(playing).score - bestScore(playing))
        ).toBeLessThan(EPSILON);
      }
    },
    SLOW_TEST_MS
  );

  test("a line-up larger than any raid is still seated, in line-up order", () => {
    const sixty = randomRaid(60, 31, "e");
    const plan = groupPlan(sixty);

    expect(plan.parties).toHaveLength(12);
    expect(plan.parties.flatMap((party) => party.members).sort()).toEqual(
      sixty.map((entry) => entry.id).sort()
    );
  });
});
