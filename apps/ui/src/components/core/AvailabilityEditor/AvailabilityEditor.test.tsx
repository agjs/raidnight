import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IUsualSlot } from "@/lib/time/Time.types";

import { AvailabilityEditorView } from "@/components/core/AvailabilityEditor/AvailabilityEditor";
import {
  dayRowView,
  hoursBetween,
  hoursLabel,
  lastSetRange,
  summaryText
} from "@/components/core/AvailabilityEditor/AvailabilityEditor.utils";

const EVENING: IUsualSlot[] = [
  { day: "Mon", hour: 20 },
  { day: "Mon", hour: 21 },
  { day: "Mon", hour: 22 }
];

test("hours between two values, both included", () => {
  expect(hoursBetween(3, 5)).toEqual([3, 4, 5]);
  expect(hoursBetween(5, 3)).toEqual([]);
});

test("hours are singular for one and plural otherwise", () => {
  expect(hoursLabel(1)).toBe("1 hour");
  expect(hoursLabel(3)).toBe("3 hours");
});

test("the summary says how many hours a week are free, or that none are", () => {
  expect(summaryText(0)).toBe(
    "No days switched on yet, so raids are not planned around you."
  );
  expect(summaryText(1)).toBe("Free 1 hour a week, every week alike.");
  expect(summaryText(3)).toBe("Free 3 hours a week, every week alike.");
});

test("a new evening starts as the latest one already set", () => {
  expect(lastSetRange(EVENING)).toEqual({ from: 20, until: 23 });
  expect(lastSetRange([])).toEqual({ from: 20, until: 23 });
});

test("a switched-on evening shows its range and its length", () => {
  const row = dayRowView("Mon", EVENING, () => undefined, {
    from: 20,
    until: 23
  });

  expect(row.on).toBe(true);
  expect(row.switchLabel).toBe("Monday: free");
  expect(row.times?.hoursText).toBe("3 hours");
  expect(row.times?.from.value).toBe(20);
  expect(row.times?.until.value).toBe(23);
});

test("a switched-off evening has no times", () => {
  const row = dayRowView("Tue", EVENING, () => undefined, {
    from: 20,
    until: 23
  });

  expect(row.on).toBe(false);
  expect(row.switchLabel).toBe("Tuesday: not free");
  expect(row.times).toBeNull();
});

test("renders the week with its switches and the summary", () => {
  const rows = [
    dayRowView("Mon", EVENING, () => undefined, { from: 20, until: 23 }),
    dayRowView("Tue", EVENING, () => undefined, { from: 20, until: 23 })
  ];
  const html = renderToStaticMarkup(
    <AvailabilityEditorView view={{ rows, summary: summaryText(3) }} />
  );

  expect(html).toContain(
    'role="switch" aria-checked="true" aria-label="Monday: free"'
  );
  expect(html).toContain(">Not free</span>");
  expect(html).toContain("<small>3 hours</small>");
  expect(html).toContain("</svg>Free ");
});
