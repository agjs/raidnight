import { expect, test } from "bun:test";

import type { IRaidPlan } from "@/lib/raid/Raid.types";

import { overfullText } from "@/features/raid/components/OverfullNote/OverfullNote.utils";

const raid: IRaidPlan["raid"] = {
  id: "r1",
  key: "k",
  name: "Raid",
  size: 2,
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

test("says how many signed up only when they do not all fit", () => {
  expect(overfullText({ raid: { ...raid, signedUp: 3 } })).toBe(
    "3 signed up for 2 places."
  );
  expect(overfullText({ raid: { ...raid, signedUp: 2 } })).toBeNull();
});
