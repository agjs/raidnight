import { describe, expect, test } from "bun:test";

import {
  toCalendarView,
  toUsualSlots,
  toUsualTimesBody,
  weekdayOf
} from "@/lib/calendar/Calendar.utils";

describe("weekdays", () => {
  test("number and name convert both ways", () => {
    expect(weekdayOf(0)).toBe("Mon");
    expect(
      toUsualSlots({ timeZone: "UTC", slots: [{ weekday: 2, minute: 1350 }] })
    ).toEqual([{ day: "Wed", minute: 1350 }]);
    expect(toUsualTimesBody([{ day: "Sun", minute: 1155 }])).toEqual({
      slots: [{ weekday: 6, minute: 1155 }]
    });
  });

  test("an out-of-range number throws", () => {
    expect(() => weekdayOf(7)).toThrow("weekday 7 out of range");
  });
});

describe("toCalendarView", () => {
  test("labels past days and keeps a change's minutes", () => {
    const view = toCalendarView({
      rows: [],
      usual: [{ day: "Mon", minute: 1200 }],
      page: {
        user: {
          id: "u1",
          discordId: "d1",
          displayName: "Ada",
          timeZone: "UTC",
          platformOwner: false,
          communityId: null,
          communitySlug: null,
          role: null,
          defaultPresetSlug: null
        },
        character: null,
        next: [],
        past: [
          {
            raidId: "r1",
            name: "Molten Core",
            startsAt: new Date(2026, 0, 3, 20).toISOString(),
            raidKey: "molten-core",
            result: "attended",
            sitOuts: 2,
            bosses: 10
          }
        ],
        decisions: [],
        usualMinutes: 60
      },
      changes: [
        {
          id: "o1",
          available: false,
          date: "2026-01-09",
          from: 1350,
          until: 1440,
          weekday: undefined,
          startsAt: "",
          endsAt: ""
        }
      ],
      catalog: new Map(),
      now: new Date(2026, 0, 5, 12)
    });

    expect(view.month).toBe("2026-01");
    expect(view.today).toBe("2026-01-05");
    expect(view.pastDays).toEqual([{ date: "2026-01-03", label: "Sat out 2" }]);
    expect(view.dayChanges).toEqual([
      {
        id: "o1",
        date: "2026-01-09",
        from: 1350,
        until: 1440,
        available: false
      }
    ]);
  });
});
