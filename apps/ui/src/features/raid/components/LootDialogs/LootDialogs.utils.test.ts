import { describe, expect, test } from "bun:test";

import type { IRaidLoot } from "@/lib/loot/loot.types";
import type { IReserveState } from "@/lib/raid/Raid.types";

import { reservedCountOf } from "@/features/raid/components/LootDialogs/LootDialogs.utils";

const loot: IRaidLoot = {
  raidId: "r",
  bosses: [],
  reservedBy: { 1: ["Nyx", "Bo"] },
  holds: {},
  sales: {},
  bestInSlot: { total: 0, inRaid: 0 },
  wornKnown: false
};

const reserves: IReserveState = {
  picks: [1, 2],
  limit: 2,
  perItem: 1,
  started: false,
  leaderLock: null,
  locked: false,
  playersWithPicks: 0
};

describe("reservedCountOf", () => {
  test("adds your own pick to the others", () => {
    expect(reservedCountOf(1, loot, reserves)).toBe(3);
    expect(reservedCountOf(2, loot, reserves)).toBe(1);
  });

  test("is zero for an item nobody reserved", () => {
    expect(reservedCountOf(9, loot, reserves)).toBe(0);
  });
});
