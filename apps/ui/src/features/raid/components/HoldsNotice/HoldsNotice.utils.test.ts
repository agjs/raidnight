import { describe, expect, test } from "bun:test";

import type { IRaidLoot, LootEntry } from "@/lib/loot/loot.types";

import {
  findHeldItem,
  holdsTitle
} from "@/features/raid/components/HoldsNotice/HoldsNotice.utils";

const item: LootEntry = {
  id: 7,
  name: "Blade",
  quality: "epic",
  slot: "Main hand",
  type: null,
  ilvl: null,
  classes: [],
  bind: null,
  set: null,
  stats: {},
  level: null,
  canEquip: true,
  score: 1,
  tag: null,
  suggested: false,
  bestInSlot: false
};

const loot: IRaidLoot = {
  raidId: "r1",
  bosses: [
    { bossIndex: 0, bossName: "Ragnaros", items: [] },
    { bossIndex: 1, bossName: "Onyxia", items: [item] }
  ],
  reservedBy: {},
  holds: {},
  sales: {},
  bestInSlot: { total: 0, inRaid: 0 },
  wornKnown: false
};

describe("holdsNotice utils", () => {
  test("finds the item and its boss", () => {
    expect(findHeldItem(loot, 7)).toEqual({ item, bossName: "Onyxia" });
  });

  test("finds nothing for an unknown item or no loot", () => {
    expect(findHeldItem(loot, 8)).toBeNull();
    expect(findHeldItem(undefined, 7)).toBeNull();
  });

  test("counts the held items", () => {
    expect(holdsTitle(1)).toBe("1 item is held");
    expect(holdsTitle(3)).toBe("3 items are held");
  });
});
