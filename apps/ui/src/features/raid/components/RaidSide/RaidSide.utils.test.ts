import { describe, expect, test } from "bun:test";

import type { BossSlot, IRaidPlan } from "@/lib/raid/Raid.types";

import { hasSomeoneSittingOut } from "@/features/raid/components/RaidSide/RaidSide.utils";

function plan(slots: BossSlot[], bench: IRaidPlan["bench"] = []): IRaidPlan {
  return {
    raid: {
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
    },
    fillSummary: "",
    bosses: [],
    players: [
      {
        id: "a",
        name: "A",
        cls: "Mage",
        role: "ranged",
        isYou: false,
        protectedBoss: null,
        slots
      }
    ],
    bench,
    holds: [],
    yourStanding: "in"
  };
}

describe("hasSomeoneSittingOut", () => {
  test("is true with a bench or a sat-out boss", () => {
    expect(
      hasSomeoneSittingOut(plan([], [{ id: "b", name: "B", cls: "Rogue" }]))
    ).toBe(true);
    expect(hasSomeoneSittingOut(plan(["ranged", "out"]))).toBe(true);
  });

  test("is false when everyone plays", () => {
    expect(hasSomeoneSittingOut(plan(["ranged"]))).toBe(false);
  });
});
