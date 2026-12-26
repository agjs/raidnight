import { describe, expect, test } from "bun:test";

import { outcomeText, shortOutcome } from "@/lib/raid/Outcome.utils";

describe("outcomeText", () => {
  test("says how many bosses an attender sat out", () => {
    expect(outcomeText("attended", 2, 9)).toBe(
      "Attended, sat out 2 of 9 bosses"
    );
    expect(outcomeText("no_show")).toBe("No-show");
    expect(outcomeText("something new")).toBe("something new");
  });
});

describe("shortOutcome", () => {
  test("is the short label of a past day", () => {
    expect(shortOutcome("attended", 2)).toBe("Sat out 2");
    expect(shortOutcome("cancelled_in_time")).toBe("Cancelled in time");
  });
});
