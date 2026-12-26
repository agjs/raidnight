import { describe, expect, test } from "bun:test";

import type { ICalendarRaid, IDayChange } from "@/lib/calendar/Calendar.types";
import type { RaidStatus } from "@/lib/raid/Raid.types";
import type { IUsualSlot } from "@/lib/time/Time.types";

import type {
  IWeekColumnInput,
  IWeekDataInput
} from "@/features/raid/components/WeekGrid/WeekGrid.types";
import {
  awayChangeOn,
  buildColumn,
  buildDayHead,
  buildLater,
  freeHoursOn,
  freeRuns,
  hourIsTaken,
  hourRows,
  nightHourOf,
  raidEndHour,
  raidStartHour,
  weekGridStyle
} from "@/features/raid/components/WeekGrid/WeekGrid.utils";

function raid(
  start: string,
  end: string | null,
  status: RaidStatus = "confirmed",
  date = "2026-12-28"
): ICalendarRaid {
  return {
    raid: {
      id: "r",
      key: "k",
      name: "Raid",
      size: 20,
      date,
      start,
      end,
      status,
      settled: false,
      settles: null,
      canReopen: false,
      shortage: null,
      leaderName: "Lee",
      guideUrl: null,
      requires: []
    },
    signedCount: 0,
    fillSummary: "",
    proposal: null,
    yourStanding: "in",
    held: []
  };
}

// 2026-12-28 is a Monday.
const usual: IUsualSlot[] = [18, 19, 20, 23].map((hour) => ({
  day: "Mon",
  hour
}));
const away: IDayChange = {
  id: "c",
  date: "2026-12-28",
  from: 0,
  until: 24,
  available: false
};
const input: IWeekDataInput = {
  today: "2026-12-28",
  usual,
  dayChanges: [],
  pastDays: [{ date: "2026-12-21", label: "Attended" }],
  focusDate: undefined
};

describe("raid hours", () => {
  test("start and end run past midnight", () => {
    expect(nightHourOf("20:30")).toBe(20.5);
    expect(raidStartHour(raid("20:00", null))).toBe(20);
    expect(raidEndHour(raid("20:00", null))).toBe(23);
    expect(raidEndHour(raid("20:00", "22:00"))).toBe(22);
    expect(raidEndHour(raid("22:00", "01:00"))).toBe(25);
  });

  test("hourIsTaken covers at least one hour from the start", () => {
    const short = [raid("20:30", "20:45")];

    expect(hourIsTaken(short, 20)).toBe(true);
    expect(hourIsTaken(short, 21)).toBe(true);
    expect(hourIsTaken(short, 22)).toBe(false);
    expect(hourIsTaken([], 20)).toBe(false);
  });

  test("freeRuns and hourRows", () => {
    expect(freeRuns([18, 19, 23])).toEqual([
      { from: 18, to: 20 },
      { from: 23, to: 24 }
    ]);
    expect(freeRuns([])).toEqual([]);
    expect(hourRows(17, 20)).toEqual([17, 18, 19]);
  });
});

describe("day views", () => {
  test("freeHoursOn and awayChangeOn", () => {
    expect(freeHoursOn("2026-12-28", usual)).toEqual([18, 19, 20, 23]);
    expect(freeHoursOn("2026-12-29", usual)).toEqual([]);
    expect(awayChangeOn([away], "2026-12-28")).toEqual(away);
    expect(awayChangeOn([away], "2026-12-29")).toBeUndefined();
    expect(
      awayChangeOn([{ ...away, available: true }], "2026-12-28")
    ).toBeUndefined();
  });

  test("buildDayHead describes today and a past day", () => {
    const today = buildDayHead("2026-12-28", input);
    const past = buildDayHead("2026-12-21", input);

    expect(today.weekdayText).toBe("Today");
    expect(today.dayNumber).toBe("28");
    expect(today.canAway).toBe(true);
    expect(today.away).toBe(false);
    expect(today.awayChangeId).toBeNull();
    expect(today.awayMessage).toBe("You are away on Monday 28 December.");
    expect(today.backMessage).toBe("Back to your usual hours on Monday.");
    expect(past.isPast).toBe(true);
    expect(past.canAway).toBe(false);
    expect(past.wasText).toBe("Attended");
  });

  test("buildDayHead marks an away day", () => {
    const head = buildDayHead("2026-12-28", {
      ...input,
      dayChanges: [away]
    });

    expect(head.away).toBe(true);
    expect(head.awayChangeId).toBe("c");
  });

  test("buildColumn places free runs and raids", () => {
    const column: IWeekColumnInput = {
      ...input,
      inView: [raid("20:00", null, "proposed")],
      hours: hourRows(17, 26),
      first: 17,
      last: 26
    };
    const view = buildColumn("2026-12-28", column);

    expect(view.style).toEqual({ height: 360 });
    expect(view.freeRuns).toEqual([
      {
        key: 18,
        from: "18:00",
        to: "20:00",
        style: { top: 40, height: 80 }
      },
      {
        key: 23,
        from: "23:00",
        to: "00:00",
        style: { top: 240, height: 40 }
      }
    ]);
    expect(view.raids[0]?.className.split(" ")).toContain("is-proposed");
    expect(view.raids[0]?.top).toBe(120);
    expect(view.raids[0]?.height).toBe(120);
    expect(view.raids[0]?.time).toBe("Proposed · 20:00");
    expect(
      buildColumn("2026-12-28", { ...column, dayChanges: [away] }).freeRuns
    ).toEqual([]);
  });

  test("buildLater words confirmed and proposed raids", () => {
    const later = buildLater([
      raid("20:00", null),
      raid("20:00", null, "proposed")
    ]);

    expect(later.map((l) => l.text)).toEqual([
      "Mon 28 Dec, 20:00",
      "No time set yet"
    ]);
    expect(later[0]?.standing).toEqual({ tone: "g", text: "Signed up" });
    expect(buildLater([])).toEqual([]);
  });

  test("weekGridStyle sets the row height", () => {
    expect(weekGridStyle()).toEqual({ "--row": "40px" });
  });
});
