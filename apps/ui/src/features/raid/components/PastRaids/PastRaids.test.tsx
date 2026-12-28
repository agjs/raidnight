import { MemoryRouter } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import PastRaids from "@/features/raid/components/PastRaids/PastRaids";

describe("PastRaids", () => {
  test("takes no room until there is a past raid to list", () => {
    expect(
      renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
          <MemoryRouter>
            <PastRaids />
          </MemoryRouter>
        </QueryClientProvider>
      )
    ).toBe("");
  });
});
