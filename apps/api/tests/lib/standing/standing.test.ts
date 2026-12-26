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

// usual slots for Sunday 19:00-23:00 UTC
const sunday = new Set([19, 20, 21, 22].map((h) => slotKey(6, h)));

const raid = {
  start: at("2026-12-27T19:00:00Z"),
  end: at("2026-12-27T22:00:00Z"),
};

describe("isFreeFor", () => {
  test("free when every hour of the raid is a usual slot", () => {
    expect(isFreeFor(raid, sunday)).toBe(true);
  });

  test("not free if one hour is missing", () => {
    const short = new Set([19, 20].map((h) => slotKey(6, h)));

    expect(isFreeFor(raid, short)).toBe(false);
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
    const short = new Set([19, 20, 22].map((h) => slotKey(6, h)));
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

  test("a partial-hour addition does not cover the hour", () => {
    const short = new Set([19, 20, 22].map((h) => slotKey(6, h)));
    const part: IOverride[] = [
      {
        start: at("2026-12-27T21:30:00Z"),
        end: at("2026-12-27T22:00:00Z"),
        available: true,
      },
    ];

    expect(isFreeFor(raid, short, part)).toBe(false);
  });

  test("a raid starting mid-hour still checks the hour it starts in", () => {
    const starts = {
      start: at("2026-12-27T19:30:00Z"),
      end: at("2026-12-27T21:30:00Z"),
    };

    expect(
      isFreeFor(
        starts,
        new Set([slotKey(6, 19), slotKey(6, 20), slotKey(6, 21)])
      )
    ).toBe(true);
    expect(isFreeFor(starts, new Set([slotKey(6, 20), slotKey(6, 21)]))).toBe(
      false
    );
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
