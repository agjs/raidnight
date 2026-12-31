import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type {
  IRaidInfo,
  IRaidPlan,
  IReserveState
} from "@/lib/raid/Raid.types";

import RaidSide from "@/features/raid/components/RaidSide/RaidSide";

const noop = () => undefined;

const raid: IRaidInfo = {
  id: "r1",
  key: "karazhan",
  name: "Karazhan",
  size: 10,
  date: "2026-12-30",
  start: "20:00",
  end: null,
  status: "confirmed",
  settled: true,
  settles: null,
  canReopen: false,
  shortage: null,
  leaderName: "Vexa",
  guideUrl: null,
  requires: []
};

const plan: IRaidPlan = {
  raid,
  fillSummary: "",
  bosses: [],
  players: [],
  bench: [{ id: "p2", name: "Sprig", cls: "Mage" }],
  holds: [],
  yourStanding: "in"
};

const reserves: IReserveState = {
  picks: [],
  limit: 2,
  perItem: 1,
  started: false,
  leaderLock: null,
  locked: false,
  playersWithPicks: 3
};

function render(canChange: boolean): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <RaidSide
        tab='lineup'
        plan={plan}
        requests={[]}
        isLeader={false}
        canChange={canChange}
        ended={false}
        reserves={reserves}
        loot={undefined}
        onPickFromLoot={noop}
      />
    </QueryClientProvider>
  );
}

describe("RaidSide", () => {
  test("offers the line-up actions while somebody sits out", () => {
    const html = render(true);

    expect(html).toContain("Request a boss");
    expect(html).toContain("Why this plan?");
  });

  test("drops the boss request once nothing can change", () => {
    expect(render(false)).not.toContain("Request a boss");
  });
});
