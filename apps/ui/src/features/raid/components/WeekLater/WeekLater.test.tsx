import { describe, expect, test } from "bun:test";

import { useWeekLaterLabel } from "@/features/raid/components/WeekLater/WeekLater.hooks";

describe("useWeekLaterLabel", () => {
  test("labels the list as later", () => {
    expect(useWeekLaterLabel()).toBe("Later");
  });
});
