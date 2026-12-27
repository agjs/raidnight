import { describe, expect, test } from "bun:test";
import { utcSlotToLocal } from "../../../src/api/profile/profile.utils";
import {
  floorQuarter,
  localParts,
  localSlotToUtc,
  nextWeekdayAt,
  zonedToInstant,
  zoneOffsetMs,
  utcQuarter,
  utcWeekday,
  slotKey,
} from "../../../src/lib/time/time";

const iso = (ms: number) => new Date(ms).toISOString();

const COPENHAGEN = "Europe/Copenhagen";

describe("zones", () => {
  test("Copenhagen is UTC+1 in December and UTC+2 in July", () => {
    expect(zoneOffsetMs(COPENHAGEN, new Date("2026-12-27T12:00:00Z"))).toBe(
      3600_000
    );
    expect(zoneOffsetMs(COPENHAGEN, new Date("2026-07-01T12:00:00Z"))).toBe(
      7200_000
    );
  });

  test("a wall clock time converts to the right instant", () => {
    expect(iso(zonedToInstant(COPENHAGEN, 2026, 12, 27, 20))).toBe(
      "2026-12-27T19:00:00.000Z"
    );
    expect(iso(zonedToInstant("America/New_York", 2026, 1, 5, 9, 30))).toBe(
      "2026-01-05T14:30:00.000Z"
    );
  });

  test("hour 24 means midnight of the next day", () => {
    expect(iso(zonedToInstant(COPENHAGEN, 2026, 12, 27, 24))).toBe(
      "2026-12-27T23:00:00.000Z"
    );
  });

  test("localParts gives Monday-based weekday", () => {
    // 2026-12-28 is a Monday
    expect(localParts("UTC", Date.parse("2026-12-28T00:00:00Z")).weekday).toBe(
      0
    );
    expect(localParts("UTC", Date.parse("2026-12-27T12:00:00Z")).weekday).toBe(
      6
    );
    expect(utcWeekday(Date.parse("2026-12-27T12:00:00Z"))).toBe(6);
  });
});

describe("usual slots", () => {
  const ref = Date.parse("2026-12-23T12:00:00Z"); // a Wednesday

  test("Tuesday 20:00 Copenhagen is Tuesday 19:00 UTC", () => {
    expect(localSlotToUtc(COPENHAGEN, 1, 20 * 60, ref)).toEqual({
      weekday: 1,
      quarter: 19 * 4,
    });
  });

  test("a quarter keeps its minutes: Tuesday 22:30 Copenhagen is 21:30 UTC", () => {
    expect(localSlotToUtc(COPENHAGEN, 1, 22 * 60 + 30, ref)).toEqual({
      weekday: 1,
      quarter: 21 * 4 + 2,
    });
  });

  test("late evening local can roll to the next UTC day", () => {
    // Sunday 00:15 local is Saturday 23:15 UTC in winter
    expect(localSlotToUtc(COPENHAGEN, 6, 15, ref)).toEqual({
      weekday: 5,
      quarter: 23 * 4 + 1,
    });
  });

  test("UTC zone is unchanged", () => {
    expect(localSlotToUtc("UTC", 2, 21 * 60, ref)).toEqual({
      weekday: 2,
      quarter: 84,
    });
    expect(slotKey(2, 84)).toBe("2-84");
  });

  test("a quarter is the quarter of an hour an instant falls in", () => {
    expect(utcQuarter(Date.parse("2026-12-23T00:14:59Z"))).toBe(0);
    expect(utcQuarter(Date.parse("2026-12-23T22:30:00Z"))).toBe(90);
    expect(utcQuarter(Date.parse("2026-12-23T23:59:00Z"))).toBe(95);
    expect(iso(floorQuarter(Date.parse("2026-12-23T22:44:10Z")))).toBe(
      "2026-12-23T22:30:00.000Z"
    );
  });
});

describe("zones half or three quarters of an hour off UTC", () => {
  const ref = Date.parse("2026-12-23T12:00:00Z");
  const KOLKATA = "Asia/Kolkata"; // UTC+5:30
  const KATHMANDU = "Asia/Kathmandu"; // UTC+5:45

  test("Tuesday 20:00 in Kolkata is Tuesday 14:30 UTC, to the quarter", () => {
    expect(localSlotToUtc(KOLKATA, 1, 20 * 60, ref)).toEqual({
      weekday: 1,
      quarter: 14 * 4 + 2,
    });
  });

  test("Tuesday 20:00 in Kathmandu is Tuesday 14:15 UTC", () => {
    expect(localSlotToUtc(KATHMANDU, 1, 20 * 60, ref)).toEqual({
      weekday: 1,
      quarter: 14 * 4 + 1,
    });
  });

  test("an early morning rolls back to the UTC day before", () => {
    // Monday 02:15 in Kolkata is Sunday 20:45 UTC
    expect(localSlotToUtc(KOLKATA, 0, 2 * 60 + 15, ref)).toEqual({
      weekday: 6,
      quarter: 20 * 4 + 3,
    });
  });

  test("every quarter of the week comes back as the time it was given", () => {
    for (const zone of [KOLKATA, KATHMANDU, COPENHAGEN, "Australia/Adelaide"]) {
      for (let weekday = 0; weekday < 7; weekday++) {
        for (let minute = 0; minute < 1440; minute += 15) {
          const utc = localSlotToUtc(zone, weekday, minute, ref);

          expect(utcSlotToLocal(zone, utc.weekday, utc.quarter, ref)).toEqual({
            weekday,
            minute,
          });
        }
      }
    }
  });

  test("the wall clock in such a zone carries its minutes", () => {
    const parts = localParts(KOLKATA, Date.parse("2026-12-23T14:30:00Z"));

    expect([parts.hour, parts.minute]).toEqual([20, 0]);
  });
});

describe("nextWeekdayAt", () => {
  const cph = COPENHAGEN;

  test("a Sunday evening rolls to the next Monday at the given local hour", () => {
    const sundayEvening = zonedToInstant(cph, 2026, 12, 27, 20);

    expect(nextWeekdayAt(cph, sundayEvening, 0, 8)).toBe(
      zonedToInstant(cph, 2026, 12, 28, 8)
    );
  });
  test("on a Monday before the hour it is the same morning; after it, the next week", () => {
    const early = zonedToInstant(cph, 2026, 12, 28, 7);
    const late = zonedToInstant(cph, 2026, 12, 28, 9);

    expect(nextWeekdayAt(cph, early, 0, 8)).toBe(
      zonedToInstant(cph, 2026, 12, 28, 8)
    );
    expect(nextWeekdayAt(cph, late, 0, 8)).toBe(
      zonedToInstant(cph, 2027, 1, 4, 8)
    );
  });
  test("the local morning depends on the player's zone", () => {
    const now = Date.UTC(2026, 11, 27, 12, 0);

    expect(nextWeekdayAt("America/New_York", now, 0, 8)).toBe(
      zonedToInstant("America/New_York", 2026, 12, 28, 8)
    );
  });
});
