import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IUsualSlot, Weekday } from "@/lib/time/Time.types";

import { AvailabilityEditorView } from "@/components/core/AvailabilityEditor/AvailabilityEditor";
import {
  dayRowView,
  hoursLabel,
  lastSetRange,
  summaryText
} from "@/components/core/AvailabilityEditor/AvailabilityEditor.utils";

/** Every quarter of an hour of a day from one minute until another. */
function quarters(day: Weekday, from: number, until: number): IUsualSlot[] {
  return Array.from({ length: (until - from) / 15 }, (_, index) => ({
    day,
    minute: from + index * 15
  }));
}

const USUAL = { from: 1200, until: 1380 };

// Monday 20:00 to 23:00
const EVENING: IUsualSlot[] = quarters("Mon", 1200, 1380);

// Monday 22:30 until 01:15 on Tuesday morning
const LATE: IUsualSlot[] = [
  ...quarters("Mon", 1350, 1440),
  ...quarters("Tue", 0, 75)
];

test("hours are singular for one and plural otherwise", () => {
  expect(hoursLabel(60)).toBe("1 hour");
  expect(hoursLabel(180)).toBe("3 hours");
  expect(hoursLabel(165)).toBe("2.75 hours");
});

test("the summary says how many hours a week are free, or that none are", () => {
  expect(summaryText(0)).toBe(
    "No days switched on yet, so raids are not planned around you."
  );
  expect(summaryText(60)).toBe("Free 1 hour a week, every week alike.");
  expect(summaryText(180)).toBe("Free 3 hours a week, every week alike.");
  expect(summaryText(450)).toBe("Free 7.5 hours a week, every week alike.");
});

test("a new evening starts as the latest one already set", () => {
  expect(lastSetRange(EVENING)).toEqual({ from: 1200, until: 1380 });
  expect(lastSetRange([])).toEqual({ from: 1200, until: 1380 });
});

test("a switched-on evening shows its range and its length", () => {
  const row = dayRowView("Mon", EVENING, () => undefined, USUAL);

  expect(row.on).toBe(true);
  expect(row.switchLabel).toBe("Monday: free");
  expect(row.times?.hoursText).toBe("3 hours");
  expect(row.times?.from.value).toBe(1200);
  expect(row.times?.until.value).toBe(1380);
});

test("an evening from 22:30 until 01:15 shows those times and its length", () => {
  const row = dayRowView("Mon", LATE, () => undefined, USUAL);

  expect(row.times?.from.value).toBe(1350);
  expect(row.times?.until.value).toBe(1515);
  expect(row.times?.hoursText).toBe("2.75 hours");
  // the small hours of Tuesday are Monday night: Tuesday itself stays off
  expect(dayRowView("Tue", LATE, () => undefined, USUAL).on).toBe(false);
});

test("renders 22:30 and 01:15 on the two time buttons", () => {
  const rows = [dayRowView("Mon", LATE, () => undefined, USUAL)];
  const html = renderToStaticMarkup(
    <AvailabilityEditorView view={{ rows, summary: summaryText(165) }} />
  );

  expect(html).toContain('aria-label="Monday from: 22:30"');
  expect(html).toContain('aria-label="Monday until: 01:15"');
  expect(html).toContain("<small>2.75 hours</small>");
  expect(html).toContain("Free 2.75 hours a week, every week alike.");
});

test("a switched-off evening has no times", () => {
  const row = dayRowView("Tue", EVENING, () => undefined, USUAL);

  expect(row.on).toBe(false);
  expect(row.switchLabel).toBe("Tuesday: not free");
  expect(row.times).toBeNull();
});

test("renders the week with its switches and the summary", () => {
  const rows = [
    dayRowView("Mon", EVENING, () => undefined, USUAL),
    dayRowView("Tue", EVENING, () => undefined, USUAL)
  ];
  const html = renderToStaticMarkup(
    <AvailabilityEditorView view={{ rows, summary: summaryText(180) }} />
  );

  expect(html).toContain(
    'role="switch" aria-checked="true" aria-label="Monday: free"'
  );
  expect(html).toContain(">Not free</span>");
  expect(html).toContain("<small>3 hours</small>");
  expect(html).toContain("</svg>Free ");
});
