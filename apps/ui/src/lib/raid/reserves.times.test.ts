import { describe, expect, test } from "bun:test";

import { countedOnce, timesMark, timesPicked } from "@/lib/raid/reserves.times";

describe("countedOnce", () => {
  test("lists a doubled entry once with its count, keeping first-seen order", () => {
    expect(countedOnce([7, 3, 7], (id) => id)).toEqual([
      { entry: 7, times: 2 },
      { entry: 3, times: 1 }
    ]);
  });
});

describe("timesPicked", () => {
  test("counts the picks on one item", () => {
    expect(timesPicked([7, 3, 7], 7)).toBe(2);
    expect(timesPicked([7, 3, 7], 9)).toBe(0);
  });
});

describe("timesMark", () => {
  test("marks only more than one", () => {
    expect(timesMark(1)).toBe("");
    expect(timesMark(2)).toBe(" ×2");
  });
});
