import { describe, expect, test } from "bun:test";

import { startsLabelOf } from "@/features/lead/components/CancelledRaids/CancelledRaids.utils";

describe("startsLabelOf", () => {
  test("words the day, date and local time", () => {
    const label = startsLabelOf("2026-03-03T19:30:00");

    expect(label).toContain("Tuesday");
    expect(label).toContain("3 March");
    expect(label).toContain("19:30");
  });
});
