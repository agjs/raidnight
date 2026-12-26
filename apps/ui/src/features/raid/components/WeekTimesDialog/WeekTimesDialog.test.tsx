import { describe, expect, test } from "bun:test";

import { useWeekTimesTitleId } from "@/features/raid/components/WeekTimesDialog/WeekTimesDialog.hooks";

describe("useWeekTimesTitleId", () => {
  test("names the dialog by its heading", () => {
    expect(useWeekTimesTitleId()).toBe("times-title");
  });
});
