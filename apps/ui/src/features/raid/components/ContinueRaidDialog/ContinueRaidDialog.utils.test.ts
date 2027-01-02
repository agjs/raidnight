import { describe, expect, test } from "bun:test";

import type { INextNight } from "@/lib/raid/Raid.types";

import {
  choiceOf,
  problemOf,
  toggled
} from "@/features/raid/components/ContinueRaidDialog/ContinueRaidDialog.utils";

const EVENING = Date.UTC(2027, 0, 3, 19);
const RESET = Date.UTC(2027, 0, 6, 4);

const ROWS = [
  { start: EVENING, free: 8, filled: true, taken: "Onyxia's Lair" },
  { start: EVENING + 86_400_000, free: 7, filled: true, taken: null }
];

const NIGHT: INextNight = {
  bosses: [
    { position: 1, name: "Ada", down: true },
    { position: 2, name: "Bru", down: false }
  ],
  resetsAt: RESET,
  times: { pool: 10, size: 10, rows: ROWS, quarters: ROWS }
};

const NOTHING = { down: undefined, startsAt: undefined };

describe("choiceOf", () => {
  test("starts from the bosses on record and the best evening that is not taken", () => {
    expect(choiceOf(NIGHT, NOTHING)).toEqual({
      down: [1],
      startsAt: EVENING + 86_400_000
    });
  });

  test("what the leader changed stands, a cleared time included", () => {
    expect(choiceOf(NIGHT, { down: [], startsAt: null })).toEqual({
      down: [],
      startsAt: null
    });
  });
});

describe("toggled", () => {
  test("marks a boss down, and up again", () => {
    expect(toggled([1], 2)).toEqual([1, 2]);
    expect(toggled([1, 2], 1)).toEqual([2]);
  });
});

describe("problemOf", () => {
  test("says nothing when the raid can go on", () => {
    expect(problemOf(NIGHT, { down: [1], startsAt: EVENING })).toBeNull();
  });

  test("names what is in the way", () => {
    expect(problemOf(NIGHT, { down: [1, 2], startsAt: EVENING })).toContain(
      "Every boss is down"
    );
    expect(problemOf(NIGHT, { down: [1], startsAt: RESET })).toContain(
      "has reset by then"
    );
    expect(
      problemOf(
        { ...NIGHT, times: { ...NIGHT.times, rows: [], quarters: [] } },
        { down: [1], startsAt: null }
      )
    ).toContain("No evening is left");
  });
});
