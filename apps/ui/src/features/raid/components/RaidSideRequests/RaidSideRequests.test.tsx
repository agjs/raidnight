import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IBossRequest, IRaidInfo, IRaidPlan } from "@/lib/raid/Raid.types";

import RaidSideRequests from "@/features/raid/components/RaidSideRequests/RaidSideRequests";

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

const request: IBossRequest = {
  id: "q1",
  raidId: "r1",
  fromName: "Nyx",
  mine: false,
  onBench: true,
  bossIndex: 0,
  replacesName: "Sprig",
  status: "open"
};

describe("RaidSideRequests", () => {
  test("shows a request as waiting for a leader", () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <RaidSideRequests requests={[request]} plan={plan} />
      </QueryClientProvider>
    );

    expect(html).toContain("Boss request");
    expect(html).toContain("Waiting for a leader.");
  });
});
