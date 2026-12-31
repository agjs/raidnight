import { describe, expect, test } from "bun:test";
import { minimumsOf } from "../../../src/api/lead/lead.utils";

describe("stored minimums", () => {
  test("a snapshot saved before longestWaitSpots existed keeps the default of two", () => {
    const minimums = minimumsOf({ gearMin: 780, noShowsAllowed: 1 });

    expect(minimums).toEqual({
      gearMin: 780,
      noShowsAllowed: 1,
      longestWaitSpots: 2,
    });
  });

  test("a saved longestWaitSpots is kept as it was saved", () => {
    const minimums = minimumsOf({
      gearMin: null,
      noShowsAllowed: null,
      longestWaitSpots: 3,
    });

    expect(minimums.longestWaitSpots).toBe(3);
  });

  test("a gear minimum from before the named steps reads as the step it reaches, or as none", () => {
    const of = (gearMin: number | null) =>
      minimumsOf({ gearMin, noShowsAllowed: null }).gearMin;

    expect(of(400)).toBeNull();
    expect(of(750)).toBe(720);
    expect(of(780)).toBe(780);
    expect(of(2000)).toBe(890);
    expect(of(null)).toBeNull();
  });
});
