import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import { WeekDayHead } from "@/features/raid/components/WeekDayHead/WeekDayHead";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

describe("WeekDayHead", () => {
  test("shows what happened on a past day instead of the away mark", () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <WeekDayHead
          day={{
            date: "2026-03-01",
            isToday: false,
            isPast: true,
            isFocus: false,
            weekdayText: "Sun",
            dayNumber: "1",
            wasText: "Raid held",
            canAway: false,
            away: false,
            awayChangeId: null,
            awayMessage: "",
            backMessage: ""
          }}
        />
      </QueryClientProvider>
    );

    expect(html).toContain("<span>Raid held</span>");
  });
});
