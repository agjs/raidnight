import { describe, expect, test } from "bun:test";
import {
  countedIn,
  isFreeFor,
  isLateCancel,
  standingOf,
} from "../../../src/lib/standing/standing";
import { type IOverride } from "../../../src/lib/standing/standing.types";
import { HOUR_MS } from "../../../src/lib/time/time.constants";
import { slotKey, utcWeekday } from "../../../src/lib/time/time";

const at = (iso: string) => Date.parse(iso);

/** Every quarter of an hour from one clock time until another on a UTC weekday; 22.5 is 22:30. */
function free(weekday: number, from: number, until: number): string[] {
  return Array.from({ length: (until - from) * 4 }, (_, index) =>
    slotKey(weekday, from * 4 + index)
  );
}

/** Every quarter of the given whole hours of a UTC weekday. */
const hoursOn = (weekday: number, hours: number[]) =>
  new Set(hours.flatMap((hour) => free(weekday, hour, hour + 1)));

// usual times for Sunday 19:00-23:00 UTC
const sunday = hoursOn(6, [19, 20, 21, 22]);

const raid = {
  start: at("2026-12-27T19:00:00Z"),
  end: at("2026-12-27T22:00:00Z"),
};

describe("isFreeFor", () => {
  test("free when every hour of the raid is a usual slot", () => {
    expect(isFreeFor(raid, sunday)).toBe(true);
  });

  test("not free if one hour is missing", () => {
    const short = hoursOn(6, [19, 20]);

    expect(isFreeFor(raid, short)).toBe(false);
  });

  test("to the quarter: free 22:15 to 01:00 fits a raid from 22:30 only while it ends by 01:00", () => {
    // Sunday 22:15 to midnight, then Monday until 01:00
    const late = new Set([...free(6, 22.25, 24), ...free(0, 0, 1)]);
    const span = (start: string, end: string) => ({
      start: at(start),
      end: at(end),
    });

    expect(
      isFreeFor(span("2026-12-27T22:30:00Z", "2026-12-28T00:30:00Z"), late)
    ).toBe(true);
    expect(
      isFreeFor(span("2026-12-27T22:15:00Z", "2026-12-28T01:00:00Z"), late)
    ).toBe(true);
    // one quarter too early, and one quarter too late
    expect(
      isFreeFor(span("2026-12-27T22:00:00Z", "2026-12-28T00:00:00Z"), late)
    ).toBe(false);
    expect(
      isFreeFor(span("2026-12-27T22:30:00Z", "2026-12-28T01:15:00Z"), late)
    ).toBe(false);
  });

  test("an empty or reversed span is never free", () => {
    expect(isFreeFor({ start: raid.start, end: raid.start }, sunday)).toBe(
      false
    );
  });

  test("a removal this week takes away an hour that is usual", () => {
    const off: IOverride[] = [
      {
        start: at("2026-12-27T20:00:00Z"),
        end: at("2026-12-27T21:00:00Z"),
        available: false,
      },
    ];

    expect(isFreeFor(raid, sunday, off)).toBe(false);
  });

  test("an addition this week covers an hour that is not usual", () => {
    const short = hoursOn(6, [19, 20, 22]);
    const add: IOverride[] = [
      {
        start: at("2026-12-27T21:00:00Z"),
        end: at("2026-12-27T22:00:00Z"),
        available: true,
      },
    ];

    expect(isFreeFor(raid, short, add)).toBe(true);
  });

  test("an addition beats a removal on the same hour", () => {
    const both: IOverride[] = [
      {
        start: at("2026-12-27T20:00:00Z"),
        end: at("2026-12-27T21:00:00Z"),
        available: false,
      },
      {
        start: at("2026-12-27T20:00:00Z"),
        end: at("2026-12-27T21:00:00Z"),
        available: true,
      },
    ];

    expect(isFreeFor(raid, sunday, both)).toBe(true);
  });

  test("an addition covers only the quarters it spans", () => {
    const short = hoursOn(6, [19, 20, 22]);
    const part: IOverride[] = [
      {
        start: at("2026-12-27T21:30:00Z"),
        end: at("2026-12-27T22:00:00Z"),
        available: true,
      },
    ];

    expect(isFreeFor(raid, short, part)).toBe(false);
    expect(
      isFreeFor(raid, new Set([...short, ...free(6, 21, 21.5)]), part)
    ).toBe(true);
  });

  test("a raid starting on the half hour needs that half hour, not the whole hour", () => {
    const starts = {
      start: at("2026-12-27T19:30:00Z"),
      end: at("2026-12-27T21:30:00Z"),
    };

    expect(isFreeFor(starts, new Set(free(6, 19.5, 21.5)))).toBe(true);
    expect(isFreeFor(starts, new Set(free(6, 19.75, 21.5)))).toBe(false);
    expect(isFreeFor(starts, new Set(free(6, 19.5, 21.25)))).toBe(false);
    expect(isFreeFor(starts, new Set(free(6, 20, 22)))).toBe(false);
  });

  test("a start between quarters checks the quarter it falls in", () => {
    const starts = {
      start: at("2026-12-27T19:40:00Z"),
      end: at("2026-12-27T20:40:00Z"),
    };

    expect(isFreeFor(starts, new Set(free(6, 19.5, 20.75)))).toBe(true);
    expect(isFreeFor(starts, new Set(free(6, 19.75, 20.75)))).toBe(false);
  });
});

describe("a raid from 22:30 to 01:30", () => {
  // Sunday 22:30 until Monday 01:30, UTC
  const late = {
    start: at("2026-12-27T22:30:00Z"),
    end: at("2026-12-28T01:30:00Z"),
  };

  /** Free from a clock time on Sunday until 02:00 on Monday. */
  const freeFrom = (from: number) =>
    new Set([...free(6, from, 24), ...free(0, 0, 2)]);

  test("fits a player free from 22:30 until 02:00", () => {
    expect(isFreeFor(late, freeFrom(22.5))).toBe(true);
  });

  test("does not fit a player free from 23:00 until 02:00", () => {
    expect(isFreeFor(late, freeFrom(23))).toBe(false);
  });

  test("does not fit a player free from 22:45, a quarter late", () => {
    expect(isFreeFor(late, freeFrom(22.75))).toBe(false);
  });

  test("fits a player free until exactly 01:30, and not one free until 01:15", () => {
    expect(
      isFreeFor(late, new Set([...free(6, 22.5, 24), ...free(0, 0, 1.5)]))
    ).toBe(true);
    expect(
      isFreeFor(late, new Set([...free(6, 22.5, 24), ...free(0, 0, 1.25)]))
    ).toBe(false);
  });

  test("a removal of the last quarter this week takes the fit away", () => {
    const off: IOverride[] = [
      {
        start: at("2026-12-28T01:15:00Z"),
        end: at("2026-12-28T03:00:00Z"),
        available: false,
      },
    ];

    expect(isFreeFor(late, freeFrom(22.5), off)).toBe(false);
  });

  test("a removal that starts when the raid ends leaves the fit", () => {
    const off: IOverride[] = [
      {
        start: at("2026-12-28T01:30:00Z"),
        end: at("2026-12-28T03:00:00Z"),
        available: false,
      },
    ];

    expect(isFreeFor(late, freeFrom(22.5), off)).toBe(true);
  });
});

describe("standing", () => {
  test("an explicit answer wins over availability", () => {
    expect(standingOf("out", true)).toBe("out");
    expect(standingOf("in", false)).toBe("in");
    expect(countedIn("out")).toBe(false);
    expect(countedIn("in")).toBe(true);
  });

  test("no answer: a forecast from usual hours, never a place", () => {
    expect(standingOf(null, true)).toBe("free");
    expect(standingOf(null, false)).toBe("busy");
    expect(countedIn(null)).toBe(false);
  });

  test("late cancel is inside 12 hours of the start", () => {
    const start = at("2026-12-27T19:00:00Z");

    expect(isLateCancel(start - 11 * HOUR_MS, start)).toBe(true);
    expect(isLateCancel(start - 12 * HOUR_MS, start)).toBe(false);
    expect(isLateCancel(start - 13 * HOUR_MS, start)).toBe(false);
  });

  test("weekday helper matches the calendar", () => {
    expect(utcWeekday(at("2026-12-27T19:00:00Z"))).toBe(6);
  });
});
