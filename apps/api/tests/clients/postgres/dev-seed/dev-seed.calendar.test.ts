import { describe, expect, test } from "bun:test";
import { seedCalendar } from "../../../helpers/db";
import { localParts } from "../../../../src/lib/time/time";

const CPH = "Europe/Copenhagen";

const HOUR = 3_600_000;

const WEEK = 168 * HOUR;

/** The sample's three upcoming raids, as the seed writes them, on a calendar. */
function upcoming(now: number, aheadHours: number) {
  const calendar = seedCalendar(now, aheadHours);

  return {
    calendar,
    barrow: calendar.at(2026, 12, 27, 20),
    hyjal: calendar.at(2026, 12, 29, 20),
    onyxia: calendar.at(2027, 1, 2, 21),
    lastPast: calendar.at(2026, 12, 20, 20),
  };
}

describe("when the sample happens", () => {
  test("in the week it was drawn for, the dates are the drawn ones", () => {
    const { barrow, calendar } = upcoming(
      Date.parse("2026-12-23T12:00:00Z"),
      0
    );

    expect(new Date(barrow).toISOString()).toBe("2026-12-27T19:00:00.000Z");
    expect(calendar.now).toBe(Date.parse("2026-12-23T12:00:00Z"));
  });

  test("at any hour of any day, a test's first raid is two to nine days ahead, on its own weekday and hour", () => {
    // every 5 hours and 7 minutes through two years: every weekday, every hour, both changes of summer time
    const start = Date.parse("2026-12-20T00:00:00Z");

    for (let now = start; now < start + 104 * WEEK; now += 5 * HOUR + 420_000) {
      const { barrow, hyjal, onyxia, lastPast, calendar } = upcoming(now, 48);
      const barrowAt = localParts(CPH, barrow);
      const hyjalAt = localParts(CPH, hyjal);
      const onyxiaAt = localParts(CPH, onyxia);

      expect(barrow - now).toBeGreaterThanOrEqual(48 * HOUR);
      expect(barrow - now).toBeLessThan(48 * HOUR + WEEK + HOUR);
      expect([barrowAt.weekday, barrowAt.hour, barrowAt.minute]).toEqual([
        6, 20, 0,
      ]);
      expect([hyjalAt.weekday, hyjalAt.hour]).toEqual([1, 20]);
      expect([onyxiaAt.weekday, onyxiaAt.hour]).toEqual([5, 21]);
      expect(hyjal).toBeGreaterThan(barrow);
      expect(onyxia).toBeGreaterThan(hyjal);
      // the record stays behind us, and the sample is never written from the future
      expect(lastPast).toBeLessThan(now);
      expect(calendar.now).toBeLessThanOrEqual(now);
      expect(calendar.now).toBeLessThan(barrow);
    }
  });

  test("a developer's sample is the week they are in: the first raid is the coming Sunday evening", () => {
    const sundayNoon = Date.parse("2027-02-07T11:00:00Z");
    const sundayNight = Date.parse("2027-02-07T19:30:00Z");

    expect(new Date(upcoming(sundayNoon, 0).barrow).toISOString()).toBe(
      "2027-02-07T19:00:00.000Z"
    );
    // once it has started, the sample moves on a week
    expect(new Date(upcoming(sundayNight, 0).barrow).toISOString()).toBe(
      "2027-02-14T19:00:00.000Z"
    );
  });

  test("a week with summer time keeps the raid at 20:00 on the wall clock", () => {
    const { barrow } = upcoming(Date.parse("2027-06-09T12:00:00Z"), 0);

    expect(new Date(barrow).toISOString()).toBe("2027-06-13T18:00:00.000Z");
  });
});
