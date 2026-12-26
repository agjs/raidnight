import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import RaidWeek from "@/features/raid/components/RaidWeek/RaidWeek";

describe("RaidWeek", () => {
  test("renders nothing until the calendar has arrived", () => {
    const client = new QueryClient();
    const html = renderToStaticMarkup(
      <QueryClientProvider client={client}>
        <RaidWeek />
      </QueryClientProvider>
    );

    expect(html).toBe("");
  });
});
