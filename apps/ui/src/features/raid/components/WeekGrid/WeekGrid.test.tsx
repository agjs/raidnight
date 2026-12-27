import { describe, expect, test } from "bun:test";

import {
  openingPage,
  weekIndexOf,
  weekTitle
} from "@/features/raid/components/WeekGrid/WeekGrid.dates.utils";
import {
  freeRuns,
  hourRows,
  nightHourOf,
  raidEndHour
} from "@/features/raid/components/WeekGrid/WeekGrid.utils";

describe("nightHourOf", () => {
  test("reads a clock time as hours into the evening", () => {
    expect(nightHourOf("20:30")).toBe(20.5);
  });

  test("reads a missing minute as the whole hour", () => {
    expect(nightHourOf("21")).toBe(21);
  });
});

describe("freeRuns", () => {
  test("joins quarters of an hour that follow each other into one stretch", () => {
    // 22:30, 22:45, 23:00, then 23:30
    expect(freeRuns([1350, 1365, 1380, 1410])).toEqual([
      { from: 1350, to: 1395 },
      { from: 1410, to: 1425 }
    ]);
  });

  test("is empty when nothing is free", () => {
    expect(freeRuns([])).toEqual([]);
  });
});

describe("hourRows", () => {
  test("lists the hours from first up to, not including, last", () => {
    expect(hourRows(17, 20)).toEqual([17, 18, 19]);
  });
});

describe("raidEndHour", () => {
  test("a raid with no end is drawn for three hours", () => {
    expect(raidEndHour({ raid: { start: "20:00", end: null } })).toBe(23);
  });

  test("a raid that ends before it starts runs past midnight", () => {
    expect(raidEndHour({ raid: { start: "23:00", end: "01:00" } })).toBe(25);
  });
});

describe("weekIndexOf", () => {
  test("never goes below the current week", () => {
    expect(weekIndexOf("2026-01-01", "2026-12-26", "EU")).toBe(0);
  });
});

describe("openingPage", () => {
  test("opens on this week when no day is focused", () => {
    expect(openingPage("2026-12-26", "EU", undefined)).toBe(0);
  });

  test("opens on the week of a focused day still to come", () => {
    expect(openingPage("2026-12-26", "EU", "2027-02-01")).toBeGreaterThan(0);
  });

  test("ignores a focused day that has passed", () => {
    expect(openingPage("2026-12-26", "EU", "2026-12-20")).toBe(0);
  });
});

describe("weekTitle", () => {
  test("names this week and the next one", () => {
    const labels = {
      thisWeek: "This raid week",
      nextWeek: "Next raid week",
      of: "Raid week of"
    };

    expect(weekTitle(0, "2026-12-22", labels)).toBe("This raid week");
    expect(weekTitle(1, "2026-12-29", labels)).toBe("Next raid week");
  });
});
