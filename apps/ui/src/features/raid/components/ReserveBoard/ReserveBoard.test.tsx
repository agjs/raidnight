import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import ReserveBoard from "@/features/raid/components/ReserveBoard/ReserveBoard";

describe("ReserveBoard", () => {
  test("renders nothing until the reserves have arrived", () => {
    expect(
      renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
          <ReserveBoard raidId='r1' loot={undefined} />
        </QueryClientProvider>
      )
    ).toBe("");
  });
});
