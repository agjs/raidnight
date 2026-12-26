import { describe, expect, test } from "bun:test";
import {
  READS_PER_DAY,
  READS_PER_WINDOW,
} from "../../../src/bot/reading/reading-limit.constants";
import {
  readingLimiter,
  WINDOW_MS,
} from "../../../src/bot/reading/reading-limit";

describe("the limit on model reads", () => {
  test("ten in ten minutes, then again once the window has passed", () => {
    const l = readingLimiter();
    const t0 = 1_800_000_000_000;

    for (let i = 0; i < READS_PER_WINDOW; i++) {
      expect(l.take("a", t0 + i * 1000)).toBe(true);
    }

    expect(l.take("a", t0 + 60_000)).toBe(false);
    // a refused message is not counted, and another player is not affected
    expect(l.take("b", t0 + 60_000)).toBe(true);
    expect(l.take("a", t0 + WINDOW_MS + 10_000)).toBe(true);
  });

  test("fifty a day for one player, and a ceiling for everyone together", () => {
    const l = readingLimiter();
    const t0 = 1_800_000_000_000;
    let ok = 0;

    for (let i = 0; i < 80; i++) {
      if (l.take("a", t0 + i * 15 * 60_000)) {
        ok++;
      }
    }

    expect(ok).toBe(READS_PER_DAY);
    const all = readingLimiter({ allPerDay: 3 });

    expect(["p", "q", "r", "s"].map((u, i) => all.take(u, t0 + i))).toEqual([
      true,
      true,
      true,
      false,
    ]);
    // the next day it opens again
    expect(all.take("s", t0 + 25 * 3_600_000)).toBe(true);
  });
});
