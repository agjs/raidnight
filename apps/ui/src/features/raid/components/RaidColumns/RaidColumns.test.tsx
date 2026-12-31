import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IRaidPlan } from "@/lib/raid/Raid.types";

import RaidColumns from "@/features/raid/components/RaidColumns/RaidColumns";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const plan: IRaidPlan = {
  raid: {
    id: "r1",
    key: "bwl",
    name: "Test raid",
    size: 20,
    date: "2026-01-02",
    start: "19:00",
    end: null,
    status: "proposed",
    settled: false,
    settles: null,
    canReopen: false,
    shortage: null,
    leaderName: "Lead",
    guideUrl: null,
    requires: []
  },
  fillSummary: "",
  bosses: [],
  players: [],
  bench: [],
  holds: [],
  yourStanding: "free"
};

const noop = () => undefined;

describe("RaidColumns", () => {
  test("stays in the page but hidden on the record tab", () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <RaidColumns
            tab='record'
            ended={false}
            opensOnReserves={false}
            pickRequests={0}
            plan={plan}
            loot={undefined}
            character={{
              firstName: "Ann",
              surname: "Test",
              region: "EU",
              faction: "Horde",
              cls: "Warrior",
              spec: "warrior/fury",
              secondSpec: null
            }}
            reserves={{
              picks: [],
              limit: 2,
              perItem: 1,
              started: false,
              leaderLock: null,
              locked: false,
              playersWithPicks: 0
            }}
            canHold={false}
            editRole={null}
            requests={[]}
            isLeader={false}
            onPickFromLoot={noop}
          />
        </MemoryRouter>
      </QueryClientProvider>
    );

    expect(html).toStartWith('<div hidden="">');
  });
});
