import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import { WeekDayColumn } from "@/features/raid/components/WeekDayColumn/WeekDayColumn";
import { useWeekDayColumnClass } from "@/features/raid/components/WeekDayColumn/WeekDayColumn.hooks";
import type { IWeekDayColumnView } from "@/features/raid/components/WeekGrid/WeekGrid.types";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const COLUMN: IWeekDayColumnView = {
  date: "2026-03-02",
  isToday: true,
  isPast: false,
  away: false,
  hours: [17, 18],
  style: { height: 80 },
  freeRuns: [
    { key: 19, from: "19:00", to: "20:00", style: { top: 80, height: 40 } }
  ],
  raids: []
};

describe("useWeekDayColumnClass", () => {
  test("gives today's column no look of its own", () => {
    expect(useWeekDayColumnClass(COLUMN)).toBe("relative border-l border-rule");
  });

  test("marks an away day", () => {
    expect(
      useWeekDayColumnClass({ ...COLUMN, isToday: false, away: true })
    ).toContain("repeating-linear-gradient");
  });
});

describe("WeekDayColumn", () => {
  test("draws the hour lines and the free stretch", () => {
    const html = renderToStaticMarkup(<WeekDayColumn column={COLUMN} />);

    expect(html).toContain("<i></i>");
    expect(html).toContain("<b>You are free</b>19:00 to 20:00");
  });
});
