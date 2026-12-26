import { describe, expect, test } from "bun:test";

import {
  addDays,
  countText,
  dayText,
  daysSinceReset,
  isBlank,
  isoDate,
  openingPage,
  rangeText,
  weekDates,
  weekIndexOf,
  weekStart,
  weekTitle
} from "@/features/raid/components/WeekGrid/WeekGrid.dates.utils";

describe("dates", () => {
  test("isoDate, addDays and dayText work in UTC", () => {
    expect(isoDate(new Date("2026-12-31T23:59:00Z"))).toBe("2026-12-31");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(dayText("2026-12-28", { weekday: "long" })).toBe("Monday");
  });

  test("rangeText and countText name the week", () => {
    expect(rangeText("2026-12-23", "2026-12-29")).toBe(
      "Wed 23 Dec to Tue 29 Dec"
    );
    expect(countText("2026-12-23", "2026-12-29")).toBe(
      "Wed 23 Dec to Tue 29 Dec · raids reset on Wednesday"
    );
  });
});

describe("isBlank", () => {
  test("isBlank is true for no value", () => {
    expect(isBlank("")).toBe(true);
    expect(isBlank(null)).toBe(true);
    expect(isBlank(undefined)).toBe(true);
    expect(isBlank("20:00")).toBe(false);
  });
});

describe("raid weeks", () => {
  test("count from the region's reset day", () => {
    expect(daysSinceReset("2026-12-28", "EU")).toBe(5);
    expect(daysSinceReset("2026-12-28", "US")).toBe(6);
    expect(weekIndexOf("2026-12-29", "2026-12-28", "EU")).toBe(0);
    expect(weekIndexOf("2026-12-30", "2026-12-28", "EU")).toBe(1);
    expect(weekIndexOf("2026-12-01", "2026-12-28", "EU")).toBe(0);
  });

  test("openingPage follows a coming raid only", () => {
    expect(openingPage("2026-12-28", "EU", undefined)).toBe(0);
    expect(openingPage("2026-12-28", "EU", "")).toBe(0);
    expect(openingPage("2026-12-28", "EU", "2026-12-01")).toBe(0);
    expect(openingPage("2026-12-28", "EU", "2027-01-07")).toBe(2);
  });

  test("weekStart, weekDates and weekTitle", () => {
    const labels = { thisWeek: "This", nextWeek: "Next", of: "Week of" };

    expect(weekStart("2026-12-28", 0, "EU")).toBe("2026-12-23");
    expect(weekStart("2026-12-28", 1, "EU")).toBe("2026-12-30");
    expect(weekDates("2026-12-30")).toHaveLength(7);
    expect(weekDates("2026-12-30").at(-1)).toBe("2027-01-05");
    expect(weekTitle(0, "2026-12-23", labels)).toBe("This");
    expect(weekTitle(1, "2026-12-30", labels)).toBe("Next");
    expect(weekTitle(2, "2027-01-06", labels)).toBe("Week of 6 January");
  });
});
