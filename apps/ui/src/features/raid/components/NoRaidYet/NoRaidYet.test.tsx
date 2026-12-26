import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import NoRaidYet from "@/features/raid/components/NoRaidYet/NoRaidYet";
import { COPY } from "@/features/raid/components/NoRaidYet/NoRaidYet.constants";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

function render(isLeader: boolean): string {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity } }
  });

  client.setQueryData(["session"], { signedIn: true, isLeader });

  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <NoRaidYet cap='This week' />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe("NoRaidYet", () => {
  test("gives a leader the way to start a raid", () => {
    const html = render(true);

    expect(html).toContain("<div>This week</div><h1>No raid planned yet</h1>");
    expect(html).toContain(COPY.leaderMessage);
    expect(html).toContain("<button");
  });

  test("tells a player to wait and shows no button", () => {
    const html = render(false);

    expect(html).toContain(COPY.playerMessage);
    expect(html).not.toContain("<button");
  });
});
