import { describe, expect, test } from "bun:test";

import type { LootRow } from "@/lib/loot/loot";

import {
  reserveCount,
  sectionsOf,
  shownRows
} from "@/features/raid/components/LootTab/LootTab.utils";

function row(
  name: string,
  slot: string,
  bossIndex: number,
  score = 0
): LootRow {
  return {
    item: {
      id: score,
      name,
      quality: "epic",
      slot,
      type: null,
      ilvl: null,
      classes: [],
      bind: null,
      set: null,
      stats: {},
      level: null
    },
    bossIndex,
    bossName: "",
    canEquip: true,
    score,
    tag: null,
    bestInSlot: false,
    suggested: false
  };
}

const helm = row("Iron Helm", "head", 0, 1);
const ring = row("Gold Ring", "finger", 2, 2);
const hood = row("Silk Hood", "head", 2, 3);
const rows = [helm, ring, hood];
const bosses = [{ name: "Ada" }, { name: "Bru" }, { name: "Cid" }];

describe("shownRows", () => {
  test("filters by kind and search text", () => {
    expect(shownRows(rows, "all", "")).toEqual(rows);
    expect(shownRows(rows, "jewel", "")).toEqual([ring]);
    expect(shownRows(rows, "armor", "hood")).toEqual([hood]);
    expect(shownRows(rows, "all", "zzz")).toEqual([]);
  });
});

describe("sectionsOf", () => {
  test("is empty without rows", () => {
    expect(sectionsOf([], bosses, "all", "all")).toEqual([]);
  });

  test("ranks estimates across bosses, with unpriced suggestions separate", () => {
    const small = {
      ...helm,
      item: { ...helm.item, upgrade: { percent: 4, over: "Hat" } }
    };
    const large = {
      ...ring,
      item: { ...ring.item, upgrade: { percent: 20, over: "Band" } }
    };
    const sections = sectionsOf(
      [small, hood, large],
      bosses,
      "all",
      "suggested"
    );

    expect(sections.map((section) => section.rows)).toEqual([
      [large, small],
      [hood]
    ]);
    expect(sectionsOf([small], bosses, "armor", "suggested")).toHaveLength(1);
    expect(sectionsOf([hood], bosses, "all", "suggested")[0]?.heading).toBe(
      "3 · Cid"
    );
  });

  test("splits by boss and drops bosses with nothing", () => {
    const sections = sectionsOf(rows, bosses, "all", "usable");

    expect(sections.map((s) => s.heading)).toEqual(["1 · Ada", "3 · Cid"]);
    expect(sections.map((s) => s.key)).toEqual(["0", "2"]);
    expect(sections[1]?.rows).toEqual([ring, hood]);
  });

  test("is one sorted list for a picked kind or best in slot", () => {
    for (const sections of [
      sectionsOf(rows, bosses, "armor", "all"),
      sectionsOf(rows, bosses, "all", "bis")
    ]) {
      expect(sections).toHaveLength(1);
      expect(sections[0]?.heading).toBeNull();
      expect(sections[0]?.rows).toEqual([hood, helm, ring]);
    }
  });
});

describe("reserveCount", () => {
  test("counts every pick of every player; nothing until the reserves arrive", () => {
    expect(reserveCount(undefined)).toBe(0);
    expect(
      reserveCount({
        locked: false,
        items: [],
        players: [
          { characterId: "a", name: "Ada", standby: false, itemIds: [1, 2] },
          { characterId: "b", name: "Bo", standby: true, itemIds: [1] },
          { characterId: "c", name: "Cy", standby: false, itemIds: [] }
        ]
      })
    ).toBe(3);
  });
});

describe("sectionsOf: what no one boss drops", () => {
  const leaf = { ...row("Old Leaf", "quest", 3, 4), bossName: "Any boss" };
  const plans = { ...row("Plans", "recipe", 4, 5), bossName: "Trash" };

  test("comes after the last boss, under its own name, trash last", () => {
    const sections = sectionsOf([plans, helm, leaf], bosses, "all", "all");

    expect(sections.map((section) => section.heading)).toEqual([
      "1 · Ada",
      "Any boss",
      "Trash"
    ]);
    expect(sections[2]?.rows).toEqual([plans]);
  });

  test("is one of the kind 'other' when a kind is picked", () => {
    expect(shownRows([plans, helm, leaf], "other", "")).toEqual([plans, leaf]);
  });
});
