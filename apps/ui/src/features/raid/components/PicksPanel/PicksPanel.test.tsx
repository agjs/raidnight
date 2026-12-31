import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type {
  IRaidInfo,
  IRaidPlan,
  IReserveState
} from "@/lib/raid/Raid.types";

import PicksPanel from "@/features/raid/components/PicksPanel/PicksPanel";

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

function render(isLeader: boolean): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <PicksPanel
        plan={plan}
        loot={undefined}
        reserves={reserves}
        isLeader={isLeader}
        inLootTab={false}
        onPickFromLoot={noop}
        leaderExtra={<i>extra</i>}
      />
    </QueryClientProvider>
  );
}

describe("PicksPanel", () => {
  test("keeps the leader's part from everyone else", () => {
    const html = render(false);

    expect(html).toContain("Your reserves");
    expect(html).not.toContain("Leading this raid");
  });

  test("shows a leader their own group", () => {
    const html = render(true);

    expect(html).toContain("Leading this raid");
    expect(html).toContain("<i>extra</i>");
  });
});
