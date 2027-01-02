import { MemoryRouter } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { JoinTeamsDialog } from "@/features/raid/components/JoinTeamsDialog/JoinTeamsDialog";

const noop = () => undefined;

test("says what happens to Team B before it does", () => {
  const html = renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <JoinTeamsDialog raidId='r1' onClose={noop} />
      </MemoryRouter>
    </QueryClientProvider>
  );

  expect(html).toContain("Team B is taken off the calendar");
  expect(html).toContain("Merge the teams");
});
