import { describe, expect, test } from "bun:test";
import { minimumsOf } from "../../../src/api/lead/lead.utils";

describe("stored minimums", () => {
  test("a snapshot saved before longestWaitSpots existed keeps the default of two", () => {
    const minimums = minimumsOf({ gearMin: 400, noShowsAllowed: 1 });

    expect(minimums).toEqual({
      gearMin: 400,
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
});
