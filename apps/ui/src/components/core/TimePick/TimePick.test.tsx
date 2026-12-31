import { describe, expect, test } from "bun:test";

import type { IStartOptions } from "@/lib/raid/Raid.types";

import {
  describePick,
  findBestRow,
  takenBy,
  whenText
} from "@/components/core/TimePick/TimePick.utils";

const HOUR = 3_600_000;
const EVENING = Date.UTC(2027, 0, 4, 19, 0);

const ROWS = [
  { start: EVENING, free: 3, filled: false, taken: null },
  { start: EVENING + HOUR, free: 0, filled: false, taken: null },
  { start: EVENING + 2 * HOUR, free: 2, filled: true, taken: "Other raid" }
];

const OPTIONS: IStartOptions = {
  pool: 4,
  size: 10,
  rows: ROWS,
  // the same starts, and the half hour after the first: one player more is free for a raid from 19:30
  quarters: [...ROWS, { start: EVENING + HOUR / 2, free: 4, taken: null }]
};

describe("describePick", () => {
  test("says nothing until a time is picked", () => {
    expect(describePick(OPTIONS, null, null)).toBe("");
  });

  test("names the raid already on at that hour", () => {
    expect(describePick(OPTIONS, EVENING + 2 * HOUR, null)).toBe(
      "Other raid is on then."
    );
  });

  test("says it is the time now when the raid is already set to it", () => {
    expect(describePick(OPTIONS, EVENING, EVENING)).toBe("The time now.");
  });

  test("counts how many players are free at that hour", () => {
    expect(describePick(OPTIONS, EVENING, null)).toBe(
      "3 of 4 players are usually free then."
    );
  });

  test("counts a raid on the half hour as a raid on the half hour", () => {
    expect(describePick(OPTIONS, EVENING + HOUR / 2, null)).toBe(
      "4 of 4 players are usually free then."
    );
    // no count is known for a quarter the server did not send: nothing is said, not the hour's count
    expect(describePick(OPTIONS, EVENING + HOUR / 4, null)).toBe("");
  });

  test("says nobody is free when no one is", () => {
    expect(describePick(OPTIONS, EVENING + HOUR, null)).toBe(
      "Nobody is usually free then."
    );
  });

  test("says nobody has set their hours when the pool is empty", () => {
    expect(describePick({ ...OPTIONS, pool: 0 }, EVENING, null)).toBe(
      "Nobody has set their availability yet."
    );
  });
});

describe("findBestRow", () => {
  test("skips taken hours and hours nobody is free in", () => {
    expect(findBestRow(OPTIONS.rows)?.start).toBe(EVENING);
  });
});

describe("takenBy", () => {
  test("treats an empty name as nobody", () => {
    expect(takenBy({ start: 0, free: 0, taken: "" })).toBeNull();
  });
});

describe("whenText", () => {
  test("joins the day and the time", () => {
    expect(whenText(EVENING)).toContain(", ");
  });
});
