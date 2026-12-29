import { expect, test } from "bun:test";

import type { IStartOptions } from "@/lib/raid/Raid.types";

import {
  describePick,
  findBestRow,
  findRowAt,
  hasPick,
  takenBy,
  whenText
} from "@/components/core/TimePick/TimePick.utils";

const HOUR = 3_600_000;
const taken = { start: HOUR, free: 5, filled: true, taken: "Onyxia" };
const empty = { start: 2 * HOUR, free: 0, filled: false, taken: "" };
const open = { start: 3 * HOUR, free: 4, filled: false };
const options: IStartOptions = {
  pool: 10,
  size: 20,
  rows: [taken, empty, open],
  quarters: [taken, empty, open]
};

test("writes a day and a time", () => {
  const start = new Date(2026, 11, 27, 20, 5).getTime();

  expect(whenText(start)).toMatch(/^Sun,? 27 Dec, 20:05$/);
});

test("finds the count for the quarter of an hour a time falls in", () => {
  const QUARTER = HOUR / 4;

  const quarters = [taken, empty, open];

  expect(findRowAt(quarters, HOUR)).toBe(taken);
  expect(findRowAt(quarters, HOUR + QUARTER - 1)).toBe(taken);
  // the next quarter is its own start: the hour's count does not stand for it
  expect(findRowAt(quarters, HOUR + QUARTER)).toBeUndefined();
  expect(findRowAt(quarters, 4 * HOUR)).toBeUndefined();
});

test("knows who has the hour and whether a time is picked", () => {
  expect(takenBy(taken)).toBe("Onyxia");
  expect(takenBy(empty)).toBeNull();
  expect(takenBy(open)).toBeNull();
  expect(takenBy(undefined)).toBeNull();
  expect(hasPick(1)).toBe(true);
  expect(hasPick(0)).toBe(false);
  expect(hasPick(null)).toBe(false);
});

test("describes the picked time", () => {
  expect(describePick(options, null, null)).toBe("");
  expect(describePick(options, HOUR, HOUR)).toBe("Onyxia is on then.");
  expect(describePick(options, 3 * HOUR, 3 * HOUR)).toBe("The time now.");
  expect(describePick(options, 9 * HOUR, null)).toBe("");
  expect(describePick(options, 2 * HOUR, null)).toBe(
    "Nobody is usually free then."
  );
  expect(describePick(options, 3 * HOUR, null)).toBe(
    "4 of 10 players are usually free then."
  );
  expect(describePick({ ...options, pool: 1 }, 3 * HOUR, null)).toBe(
    "4 of 1 player is usually free then."
  );
  expect(describePick({ ...options, pool: 0 }, 3 * HOUR, null)).toBe(
    "Nobody has set their availability yet."
  );
});

test("suggests the first open hour with free players", () => {
  expect(findBestRow(options.rows)).toBe(open);
  expect(findBestRow([taken, empty])).toBeUndefined();
});
