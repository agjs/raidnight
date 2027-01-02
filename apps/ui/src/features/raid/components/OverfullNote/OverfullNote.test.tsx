import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IRaidPlan } from "@/lib/raid/Raid.types";

import { OverfullNote } from "@/features/raid/components/OverfullNote/OverfullNote";

const noop = () => undefined;

const raid: IRaidPlan["raid"] = {
  id: "r1",
  key: "k",
  name: "Raid",
  size: 1,
  date: "2026-01-02",
  start: "19:00",
  end: null,
  status: "confirmed",
  settled: false,
  settles: null,
  canReopen: false,
  shortage: null,
  leaderName: "Lead",
  guideUrl: null,
  requires: []
};

const htmlFor = (signedUp: number) =>
  renderToStaticMarkup(
    <OverfullNote plan={{ raid: { ...raid, signedUp } }} onSplit={noop} />
  );

test("offers two teams when more signed up than there are places", () => {
  expect(htmlFor(2)).toContain("Split into two teams");
  expect(htmlFor(1)).toBe("");
});
