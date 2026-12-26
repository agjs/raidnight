import { describe, expect, test } from "bun:test";

import type { IRaidLoot, LootEntry } from "@/lib/loot/loot.types";

import type { ILootAward } from "@/features/raid/Raid.types";
import {
  howText,
  toAwardRows
} from "@/features/raid/components/Awards/Awards.utils";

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
  bosses: [{ bossIndex: 0, bossName: "Onyxia", items: [item] }],
  reservedBy: {},
  holds: {},
  sales: {},
  bestInSlot: { total: 0, inRaid: 0 },
  wornKnown: false
};

const award: ILootAward = {
  itemId: 7,
  itemName: "Blade",
  characterId: "c1",
  playerName: "Jaina",
  how: "roll",
  rolls: [
    { name: "Thrall", roll: 12 },
    { name: "Jaina", roll: 88 }
  ],
  boss: "Onyxia",
  awardedAt: "2026-03-05T20:00:00Z"
};

describe("awards utils", () => {
  test("adds the winning roll only where a roll decided", () => {
    expect(howText(award)).toBe("Open roll, 88");
    expect(howText({ ...award, how: "reserve" })).toBe("Reserve roll, 88");
    expect(howText({ ...award, how: "given" })).toBe("Given by the leader");
    expect(howText({ ...award, rolls: [] })).toBe("Open roll");
  });

  test("builds rows with a distinct key per copy", () => {
    const rows = toAwardRows(
      [award, { ...award, characterId: null, boss: null }],
      loot
    );

    expect(rows.map((r) => r.key)).toEqual(["7-0", "7-1"]);
    expect(rows[0]?.known).toEqual({ item, bossName: "Onyxia" });
    expect(rows[0]?.characterId).toBe("c1");
    expect(rows[0]?.boss).toBe(" · Onyxia");
    expect(rows[1]?.characterId).toBeUndefined();
    expect(rows[1]?.boss).toBe("");
  });

  test("leaves the item unknown without loot", () => {
    const rows = toAwardRows([{ ...award, boss: "" }], undefined);

    expect(rows[0]?.known).toBeNull();
    expect(rows[0]?.boss).toBe("");
  });
});
