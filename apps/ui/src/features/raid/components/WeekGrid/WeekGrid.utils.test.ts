import { describe, expect, test } from "bun:test";

import type { ICalendarRaid, IDayChange } from "@/lib/calendar/Calendar.types";
import type { RaidStatus } from "@/lib/raid/Raid.types";
import type { IUsualSlot, Weekday } from "@/lib/time/Time.types";

import type {
  IWeekColumnInput,
  IWeekDataInput
} from "@/features/raid/components/WeekGrid/WeekGrid.types";
import {
  awayChangeOn,
  buildColumn,
  buildDayHead,
  buildLater,
  freeQuartersOn,
  freeRuns,
  hourRows,
  nightHourOf,
  quarterIsTaken,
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

/** Every quarter of an hour of a day from one minute until another. */
function quarters(day: Weekday, from: number, until: number): IUsualSlot[] {
  return Array.from({ length: (until - from) / 15 }, (_, index) => ({
    day,
    minute: from + index * 15
  }));
}

/** The quarters of a night from one clock hour until another, as night minutes; 22.5 is 22:30. */
function nightQuarters(from: number, until: number): number[] {
  return Array.from(
    { length: (until - from) * 4 },
    (_, index) => from * 60 + index * 15
  );
}

// 2026-12-28 is a Monday: free 18:00 to 21:00 and 23:00 to midnight.
const usual: IUsualSlot[] = [
  ...quarters("Mon", 1080, 1260),
  ...quarters("Mon", 1380, 1440)
];
const away: IDayChange = {
  id: "c",
  date: "2026-12-28",
  from: 0,
  until: 1440,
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

  test("a raid takes the quarters it sits on, and at least an hour from its start", () => {
    const short = [raid("20:30", "20:45")];

    expect(quarterIsTaken(short, 1215)).toBe(false);
    expect(quarterIsTaken(short, 1230)).toBe(true);
    expect(quarterIsTaken(short, 1275)).toBe(true);
    expect(quarterIsTaken(short, 1290)).toBe(false);
    expect(quarterIsTaken([], 1200)).toBe(false);
  });

  test("a raid from 22:30 to 01:30 leaves the quarter before and the quarter after free", () => {
    const late = [raid("22:30", "01:30")];

    expect(quarterIsTaken(late, 1335)).toBe(false);
    expect(quarterIsTaken(late, 1350)).toBe(true);
    expect(quarterIsTaken(late, 1515)).toBe(true);
    expect(quarterIsTaken(late, 1530)).toBe(false);
  });

  test("freeRuns and hourRows", () => {
    expect(
      freeRuns([...nightQuarters(18, 20), ...nightQuarters(23, 24)])
    ).toEqual([
      { from: 1080, to: 1200 },
      { from: 1380, to: 1440 }
    ]);
    expect(freeRuns(nightQuarters(22.5, 25.25))).toEqual([
      { from: 1350, to: 1515 }
    ]);
    expect(freeRuns([])).toEqual([]);
    expect(hourRows(17, 20)).toEqual([17, 18, 19]);
  });
});

describe("day views", () => {
  test("freeQuartersOn and awayChangeOn", () => {
    expect(freeQuartersOn("2026-12-28", usual)).toEqual([
      ...nightQuarters(18, 21),
      ...nightQuarters(23, 24)
    ]);
    expect(freeQuartersOn("2026-12-29", usual)).toEqual([]);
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
    expect(today.backMessage).toBe("Back to your availability on Monday.");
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
        key: 1080,
        from: "18:00",
        to: "20:00",
        style: { top: 40, height: 80 }
      },
      {
        key: 1380,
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

  test("free time from 22:30 until 01:15 is drawn from half a row down to a quarter of a row", () => {
    const view = buildColumn("2026-12-28", {
      ...input,
      usual: [...quarters("Mon", 1350, 1440), ...quarters("Tue", 0, 75)],
      inView: [],
      hours: hourRows(17, 26),
      first: 17,
      last: 26
    });

    expect(view.freeRuns).toEqual([
      {
        key: 1350,
        from: "22:30",
        to: "01:15",
        style: { top: 220, height: 110 }
      }
    ]);
  });

  test("free time around a raid on the half hour stops and starts at the raid", () => {
    const view = buildColumn("2026-12-28", {
      ...input,
      usual: [...quarters("Mon", 1200, 1440), ...quarters("Tue", 0, 120)],
      inView: [raid("22:30", "01:30")],
      hours: hourRows(17, 26),
      first: 17,
      last: 26
    });

    expect(view.freeRuns.map((run) => `${run.from} to ${run.to}`)).toEqual([
      "20:00 to 22:30",
      "01:30 to 02:00"
    ]);
    expect(view.raids[0]?.top).toBe(220);
    expect(view.raids[0]?.height).toBe(120);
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
