import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IBossRequest, IRaidInfo, IRaidPlan } from "@/lib/raid/Raid.types";

import RequestsToAnswer from "@/features/raid/components/RequestsToAnswer/RequestsToAnswer";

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

function render(requests: IBossRequest[]): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <RequestsToAnswer requests={requests} plan={plan} />
    </QueryClientProvider>
  );
}

describe("RequestsToAnswer", () => {
  test("renders nothing when nothing is open", () => {
    expect(render([{ ...request, status: "approved" }])).toBe("");
  });

  test("offers both answers for an open request", () => {
    const html = render([request]);

    expect(html).toContain('aria-label="Boss request to answer"');
    expect(html).toContain("Approve");
    expect(html).toContain("Decline");
  });
});
