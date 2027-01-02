import { MemoryRouter } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RAID_KEYS } from "@/features/raid/Raid.constants";
import type { ITeamsPage } from "@/features/raid/Raid.teams.types";
import { TeamsBoard } from "@/features/raid/components/TeamsBoard/TeamsBoard";

const PAGE: ITeamsPage = {
  teams: (["A", "B"] as const).map((letter) => ({
    letter,
    raidId: letter,
    startsAt: 0,
    leader: "Lead",
    size: 10,
    players: [],
    open: { tank: 2, healer: 2, damage: 6 }
  })),
  aside: [],
  canArrange: true
};

function htmlFor(page: ITeamsPage): string {
  const client = new QueryClient();

  client.setQueryData(RAID_KEYS.teams("r1"), page);

  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <TeamsBoard raidId='r1' />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

test("a leader sees both teams, the standby place and the way back to one team", () => {
  const html = htmlFor(PAGE);

  expect(html).toContain("Merge into one team");
  expect(html).toContain("On standby");
});

test("a member reads the teams and changes nothing", () => {
  const html = htmlFor({ ...PAGE, canArrange: false });

  expect(html).not.toContain("<button");
  expect(html).not.toContain("On standby");
});
