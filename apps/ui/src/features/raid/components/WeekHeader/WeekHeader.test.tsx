import { describe, expect, test } from "bun:test";

import { useWeekHeaderLabels } from "@/features/raid/components/WeekHeader/WeekHeader.hooks";

describe("useWeekHeaderLabels", () => {
  test("names the two week arrows", () => {
    expect(useWeekHeaderLabels()).toEqual({
      previous: "The raid week before",
      next: "The next raid week"
    });
  });
});
