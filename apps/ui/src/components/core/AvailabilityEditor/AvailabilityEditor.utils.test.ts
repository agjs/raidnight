import { expect, test } from "bun:test";

import type { IUsualSlot, Weekday } from "@/lib/time/Time.types";

import { AVAILABILITY_CLASS } from "@/components/core/AvailabilityEditor/AvailabilityEditor.constants";
import type { INightRange } from "@/components/core/AvailabilityEditor/AvailabilityEditor.types";
import {
  centreInList,
  dayRowView,
  hoursLabel,
  lastSetRange,
  summaryText,
  timesBetween
} from "@/components/core/AvailabilityEditor/AvailabilityEditor.utils";

/** Every quarter of an hour of a day from one minute until another. */
function quarters(day: Weekday, from: number, until: number): IUsualSlot[] {
  return Array.from({ length: (until - from) / 15 }, (_, index) => ({
    day,
    minute: from + index * 15
  }));
}

// Friday 20:00 to 22:00
const friday: IUsualSlot[] = quarters("Fri", 1200, 1320);

const minuteOf = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);

  return hours * 60 + minutes;
};

test("times between includes both ends, a quarter of an hour apart, and is empty when reversed", () => {
  expect(timesBetween(360, 405)).toEqual([360, 375, 390, 405]);
  expect(timesBetween(360, 360)).toEqual([360]);
  expect(timesBetween(405, 360)).toEqual([]);
});

test("labels and summary word the hours", () => {
  expect(hoursLabel(60)).toBe("1 hour");
  expect(hoursLabel(180)).toBe("3 hours");
  expect(hoursLabel(90)).toBe("1.5 hours");
  expect(summaryText(180)).toBe("Free 3 hours a week, every week alike.");
  expect(summaryText(465)).toBe("Free 7.75 hours a week, every week alike.");
  expect(summaryText(0)).toBe(
    "No days switched on yet, so raids are not planned around you."
  );
});

test("a new evening copies the latest set one, else the usual", () => {
  const usual: IUsualSlot[] = [...quarters("Mon", 1080, 1140), ...friday];

  expect(lastSetRange(usual)).toEqual({ from: 1200, until: 1320 });
  expect(lastSetRange([])).toEqual({ from: 1200, until: 1380 });
});

test("centring a missing element does nothing", () => {
  expect(() => {
    centreInList(null);
  }).not.toThrow();
});

test("centring scrolls the element to the middle", () => {
  const calls: unknown[] = [];
  const element = {
    scrollIntoView: (options: ScrollIntoViewOptions) => {
      calls.push(options);
    }
  };

  centreInList(element);
  expect(calls).toEqual([{ block: "center" }]);
});

test("a switched-off day turns on with the last set evening", () => {
  const set: [Weekday, INightRange | null][] = [];
  const view = dayRowView("Mon", [], (day, range) => set.push([day, range]), {
    from: 1170,
    until: 1350
  });

  expect(view.on).toBe(false);
  expect(view.times).toBeNull();
  expect(view.rowClass).toBe(AVAILABILITY_CLASS.row);
  expect(view.switchLabel).toBe("Monday: not free");
  view.toggle();
  expect(set).toEqual([["Mon", { from: 1170, until: 1350 }]]);
});

test("a switched-on day offers times and keeps them in order", () => {
  const set: [Weekday, INightRange | null][] = [];
  const view = dayRowView(
    "Fri",
    friday,
    (day, range) => set.push([day, range]),
    { from: 1200, until: 1380 }
  );

  expect(view.rowClass).toBe(AVAILABILITY_CLASS.row);
  expect(view.on).toBe(true);
  expect(view.switchLabel).toBe("Friday: free");
  expect(view.times?.hoursText).toBe("2 hours");
  // from 06:00 to 03:00 the next morning, until from a quarter of an hour on to 06:00 the next morning
  expect(view.times?.from.options.at(0)).toBe(minuteOf("06:00"));
  expect(view.times?.from.options.at(-1)).toBe(minuteOf("27:00"));
  expect(view.times?.until.options.at(0)).toBe(minuteOf("20:15"));
  expect(view.times?.until.options.at(-1)).toBe(minuteOf("30:00"));

  view.times?.from.onPick(minuteOf("23:00"));
  view.times?.until.onPick(minuteOf("25:00"));
  view.toggle();
  expect(set).toEqual([
    ["Fri", { from: minuteOf("23:00"), until: minuteOf("24:00") }],
    ["Fri", { from: minuteOf("20:00"), until: minuteOf("25:00") }],
    ["Fri", null]
  ]);
});

test("both lists offer every quarter of an hour: 00, 15, 30 and 45", () => {
  const view = dayRowView("Fri", friday, () => undefined, {
    from: 1200,
    until: 1380
  });
  const from = view.times?.from.options ?? [];
  const until = view.times?.until.options ?? [];

  expect(from.length).toBe(85);
  expect(from.every((time, index) => time === 360 + index * 15)).toBe(true);

  for (const time of ["22:00", "22:15", "22:30", "22:45", "25:15"]) {
    expect(from).toContain(minuteOf(time));
  }

  expect(until.slice(0, 4)).toEqual(
    ["20:15", "20:30", "20:45", "21:00"].map(minuteOf)
  );
  expect(until.every((time) => time % 15 === 0)).toBe(true);
  expect(until).toContain(minuteOf("25:15"));
});

test("a day can be set from 22:30 until 01:15", () => {
  const set: [Weekday, INightRange | null][] = [];
  const view = dayRowView(
    "Fri",
    friday,
    (day, range) => set.push([day, range]),
    { from: 1200, until: 1380 }
  );

  // the start moves past the end, so the end follows an hour on; then the end is picked
  view.times?.from.onPick(minuteOf("22:30"));
  expect(set).toEqual([["Fri", { from: 1350, until: 1410 }]]);

  const late = dayRowView(
    "Fri",
    quarters("Fri", 1350, 1410),
    (day, range) => set.push([day, range]),
    { from: 1200, until: 1380 }
  );

  late.times?.until.onPick(minuteOf("25:15"));
  expect(set.at(-1)).toEqual(["Fri", { from: 1350, until: 1515 }]);
  expect(late.times?.until.options.at(0)).toBe(minuteOf("22:45"));
});

test("a start moved earlier keeps the end", () => {
  const set: [Weekday, INightRange | null][] = [];
  const view = dayRowView(
    "Fri",
    friday,
    (day, range) => set.push([day, range]),
    { from: 1200, until: 1380 }
  );

  view.times?.from.onPick(minuteOf("19:45"));
  expect(set).toEqual([["Fri", { from: 1185, until: 1320 }]]);
});
