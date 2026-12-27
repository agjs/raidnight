import { describe, expect, test } from "bun:test";

import type { IBoss, IRaidPlan } from "@/lib/raid/Raid.types";

import { satOutBosses } from "@/features/raid/components/RequestBossDialog/RequestBossDialog.utils";

function boss(name: string): IBoss {
  return {
    name,
    guideUrl: null,
    need: { tanks: 2, healers: 1, damage: 7 },
    parties: [],
    buffs: { assignments: [], options: [], duplicates: [], missing: [] },
    changes: []
  };
}

const plan: IRaidPlan = {
  raid: {
    id: "r",
    key: "k",
    name: "Raid",
    size: 10,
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
  bosses: [boss("Ada"), boss("Bru")],
  players: [
    {
      id: "me",
      name: "Me",
      cls: "Mage",
      role: "ranged",
      isYou: true,
      protectedBoss: null,
      slots: ["ranged", "out"]
    }
  ],
  bench: [],
  holds: [],
  yourStanding: "in"
};

describe("satOutBosses", () => {
  test("lists the bosses you sit out with their place and need", () => {
    expect(satOutBosses(plan)).toEqual([
      { index: 1, name: "Bru", need: "2 tanks · 1 healer · 7 damage" }
    ]);
  });

  test("is empty when you are not in the line-up", () => {
    expect(satOutBosses({ ...plan, players: [] })).toEqual([]);
  });
});
