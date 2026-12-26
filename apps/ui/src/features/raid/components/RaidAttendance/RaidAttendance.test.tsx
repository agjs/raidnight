import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import RaidAttendance from "@/features/raid/components/RaidAttendance/RaidAttendance";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

describe("RaidAttendance", () => {
  test("frames the attendance list in a panel", () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <RaidAttendance
            raid={{
              raidId: "r1",
              name: "Test raid",
              key: "bwl",
              date: "2026-01-02",
              start: "19:00",
              status: "confirmed",
              finished: true
            }}
            raidId='r1'
          />
        </MemoryRouter>
      </QueryClientProvider>
    );

    expect(html).toStartWith("<div>");
  });
});
