import { describe, expect, test } from "bun:test";

import type { IUsualSlot } from "@/lib/time/Time.types";
import {
  clock,
  nightQuarters,
  nightRange,
  quartersBetween,
  slotOf,
  withNight
} from "@/lib/time/nights";

describe("night minutes", () => {
  test("the clock shows the minutes, and wraps past midnight", () => {
    expect(clock(1200)).toBe("20:00");
    expect(clock(1350)).toBe("22:30");
    expect(clock(1365)).toBe("22:45");
    expect(clock(1440)).toBe("00:00");
    expect(clock(1515)).toBe("01:15");
    expect(clock(375)).toBe("06:15");
  });

  test("a night minute past midnight is stored on the next day", () => {
    expect(slotOf("Wed", 1350)).toEqual({ day: "Wed", minute: 1350 });
    expect(slotOf("Wed", 1440)).toEqual({ day: "Thu", minute: 0 });
    expect(slotOf("Wed", 1500)).toEqual({ day: "Thu", minute: 60 });
    expect(slotOf("Sun", 1515)).toEqual({ day: "Mon", minute: 75 });
  });

  test("quarters between two times step by fifteen minutes", () => {
    expect(quartersBetween(1350, 1410)).toEqual([1350, 1365, 1380, 1395]);
    expect(quartersBetween(1350, 1350)).toEqual([]);
    expect(quartersBetween(1410, 1350)).toEqual([]);
  });
});

describe("one evening", () => {
  test("22:30 until 01:15 is written as eleven quarters across midnight, and read back", () => {
    const usual = withNight([], "Wed", { from: 1350, until: 1515 });

    expect(usual.length).toBe(11);
    expect(usual[0]).toEqual({ day: "Wed", minute: 1350 });
    expect(usual[5]).toEqual({ day: "Wed", minute: 1425 });
    expect(usual[6]).toEqual({ day: "Thu", minute: 0 });
    expect(usual.at(-1)).toEqual({ day: "Thu", minute: 60 });
    expect(nightRange(usual, "Wed")).toEqual({ from: 1350, until: 1515 });
    expect(nightQuarters(usual, "Wed")).toEqual(quartersBetween(1350, 1515));
    // the small hours belong to Wednesday night, not to Thursday
    expect(nightRange(usual, "Thu")).toBeNull();
    expect(nightRange(usual, "Tue")).toBeNull();
  });

  test("setting one evening replaces it and leaves the others", () => {
    const tuesday: IUsualSlot[] = withNight([], "Tue", {
      from: 1200,
      until: 1380
    });
    const both = withNight(tuesday, "Wed", { from: 1350, until: 1515 });
    const moved = withNight(both, "Wed", { from: 1215, until: 1245 });

    expect(nightRange(moved, "Tue")).toEqual({ from: 1200, until: 1380 });
    expect(nightRange(moved, "Wed")).toEqual({ from: 1215, until: 1245 });
    expect(moved.length).toBe(12 + 2);
    expect(withNight(moved, "Wed", null)).toEqual(tuesday);
  });

  test("an evening that ends at 06:00 the next morning is kept whole", () => {
    const usual = withNight([], "Fri", { from: 1320, until: 1800 });

    expect(nightRange(usual, "Fri")).toEqual({ from: 1320, until: 1800 });
    expect(usual.at(-1)).toEqual({ day: "Sat", minute: 345 });
  });
});
