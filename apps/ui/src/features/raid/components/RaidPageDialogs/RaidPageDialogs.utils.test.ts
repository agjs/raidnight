import { describe, expect, test } from "bun:test";

import type { IRaidInfo } from "@/lib/raid/Raid.types";

import { hasRaidStarted } from "@/features/raid/components/RaidPageDialogs/RaidPageDialogs.utils";

const raid: IRaidInfo = {
  id: "r",
  key: "k",
  name: "Raid",
  size: 20,
  date: "2026-12-27",
  start: "20:00",
  end: null,
  status: "confirmed",
  settled: false,
  settles: null,
  canReopen: false,
  shortage: null,
  leaderName: "Lee",
  guideUrl: null,
  requires: []
};

const start = new Date(2026, 11, 27, 20, 0).getTime();

describe("hasRaidStarted", () => {
  test("is true once the confirmed start has passed", () => {
    expect(hasRaidStarted(raid, false, start)).toBe(true);
    expect(hasRaidStarted(raid, false, start - 1)).toBe(false);
  });

  test("a proposed raid never starts by the clock", () => {
    expect(
      hasRaidStarted({ ...raid, status: "proposed" }, false, start + 1)
    ).toBe(false);
  });

  test("a played raid has started", () => {
    expect(hasRaidStarted({ ...raid, status: "proposed" }, true, 0)).toBe(true);
  });
});
