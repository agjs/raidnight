import { expect, test } from "bun:test";

import {
  hasSlot,
  longDate,
  monthName,
  raidHours,
  shortDate,
  toggleSlot,
  weekdayOf
} from "@/lib/time/dates";

test("weekday of a date", () => {
  expect(weekdayOf("2026-12-27")).toBe("Sun");
  expect(weekdayOf("2026-12-28")).toBe("Mon");
  expect(weekdayOf("2026-12-29")).toBe("Tue");
});

test("labels read as the prototype does", () => {
  expect(longDate("2026-12-27")).toBe("Sunday 27 December");
  expect(shortDate("2026-12-30")).toBe("Wed 30 Dec");
  expect(monthName("2026-12")).toBe("December 2026");
});

test("raid hours, with 00:00 meaning midnight", () => {
  expect(raidHours("20:00", "23:00")).toEqual([20, 21, 22]);
  expect(raidHours("21:00", "00:00")).toEqual([21, 22, 23]);
});

test("usual times toggle one hour", () => {
  const on = toggleSlot([], { day: "Tue", hour: 20 });

  expect(hasSlot(on, "Tue", 20)).toBe(true);
  expect(toggleSlot(on, { day: "Tue", hour: 20 })).toEqual([]);
});
