import { describe, expect, test } from "bun:test";

import {
  awayChangeOn,
  comingDays
} from "@/components/core/DaysAway/DaysAway.utils";

const usual = [{ day: "Wed" as const, minute: 1200 }];
const away = {
  id: "a",
  date: "2026-12-31",
  from: 0,
  until: 1440,
  available: false
};

describe("days away", () => {
  test("only a whole day away counts as away", () => {
    expect(awayChangeOn([away], "2026-12-31")).toBe(away);
    expect(awayChangeOn([{ ...away, until: 600 }], "2026-12-31")).toBe(
      undefined
    );
    expect(awayChangeOn([away], "2027-01-01")).toBe(undefined);
  });

  test("the coming days are the usual raid days of two weeks, and any day already away", () => {
    expect(comingDays("2026-12-30", usual, [away])).toEqual([
      "2026-12-30",
      "2026-12-31",
      "2027-01-06"
    ]);
  });
});
