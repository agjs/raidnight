import { expect, test } from "bun:test";

import type { IUsualSlot, Weekday } from "@/lib/time/Time.types";

import { AVAILABILITY_CLASS } from "@/components/core/AvailabilityEditor/AvailabilityEditor.constants";
import type { INightRange } from "@/components/core/AvailabilityEditor/AvailabilityEditor.types";
import {
  centreInList,
  dayRowView,
  hoursBetween,
  hoursLabel,
  lastSetRange,
  summaryText
} from "@/components/core/AvailabilityEditor/AvailabilityEditor.utils";

const friday: IUsualSlot[] = [
  { day: "Fri", hour: 20 },
  { day: "Fri", hour: 21 }
];

test("hours between includes both ends and is empty when reversed", () => {
  expect(hoursBetween(6, 8)).toEqual([6, 7, 8]);
  expect(hoursBetween(6, 6)).toEqual([6]);
  expect(hoursBetween(8, 6)).toEqual([]);
});

test("labels and summary word the hours", () => {
  expect(hoursLabel(1)).toBe("1 hour");
  expect(hoursLabel(3)).toBe("3 hours");
  expect(summaryText(3)).toBe("Free 3 hours a week, every week alike.");
  expect(summaryText(0)).toBe(
    "No days switched on yet, so raids are not planned around you."
  );
});

test("a new evening copies the latest set one, else the usual", () => {
  const usual: IUsualSlot[] = [{ day: "Mon", hour: 18 }, ...friday];

  expect(lastSetRange(usual)).toEqual({ from: 20, until: 22 });
  expect(lastSetRange([])).toEqual({ from: 20, until: 23 });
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
    from: 19,
    until: 22
  });

  expect(view.on).toBe(false);
  expect(view.times).toBeNull();
  expect(view.rowClass).toBe(AVAILABILITY_CLASS.row);
  expect(view.switchLabel).toBe("Monday: not free");
  view.toggle();
  expect(set).toEqual([["Mon", { from: 19, until: 22 }]]);
});

test("a switched-on day offers times and keeps them in order", () => {
  const set: [Weekday, INightRange | null][] = [];
  const view = dayRowView(
    "Fri",
    friday,
    (day, range) => set.push([day, range]),
    { from: 20, until: 23 }
  );

  expect(view.rowClass).toBe(AVAILABILITY_CLASS.row);
  expect(view.on).toBe(true);
  expect(view.switchLabel).toBe("Friday: free");
  expect(view.times?.hoursText).toBe("2 hours");
  expect(view.times?.from.options.at(0)).toBe(6);
  expect(view.times?.from.options.at(-1)).toBe(27);
  expect(view.times?.until.options.at(0)).toBe(21);
  expect(view.times?.until.options.at(-1)).toBe(30);

  view.times?.from.onPick(23);
  view.times?.until.onPick(25);
  view.toggle();
  expect(set).toEqual([
    ["Fri", { from: 23, until: 24 }],
    ["Fri", { from: 20, until: 25 }],
    ["Fri", null]
  ]);
});
