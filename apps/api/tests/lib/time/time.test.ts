import { describe, expect, test } from "bun:test";
import {
  localParts,
  localSlotToUtc,
  nextWeekdayAt,
  zonedToInstant,
  zoneOffsetMs,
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
    expect(localSlotToUtc(COPENHAGEN, 1, 20, ref)).toEqual({
      weekday: 1,
      hour: 19,
    });
  });

  test("late evening local can roll to the next UTC day", () => {
    // Sunday 00:30 local is Saturday 23:30 UTC in winter
    expect(localSlotToUtc(COPENHAGEN, 6, 0, ref)).toEqual({
      weekday: 5,
      hour: 23,
    });
  });

  test("UTC zone is unchanged", () => {
    expect(localSlotToUtc("UTC", 2, 21, ref)).toEqual({ weekday: 2, hour: 21 });
    expect(slotKey(2, 21)).toBe("2-21");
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
