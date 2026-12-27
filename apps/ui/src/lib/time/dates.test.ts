import { expect, test } from "bun:test";

import {
  hoursAWeek,
  hoursText,
  longDate,
  monthName,
  raidHours,
  shortDate,
  slotKey,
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

test("a usual slot is looked up by its day and minute", () => {
  expect(slotKey({ day: "Tue", minute: 1350 })).toBe("Tue-1350");
});

test("a length of time reads in hours, to the quarter", () => {
  expect(hoursText(60)).toBe("1 hour");
  expect(hoursText(180)).toBe("3 hours");
  expect(hoursText(450)).toBe("7.5 hours");
  expect(hoursText(165)).toBe("2.75 hours");
  expect(hoursText(15)).toBe("0.25 hours");
  expect(hoursAWeek(420)).toBe("7 hours a week");
  expect(hoursAWeek(450)).toBe("7.5 hours a week");
  expect(hoursAWeek(60)).toBe("1 hour a week");
});
