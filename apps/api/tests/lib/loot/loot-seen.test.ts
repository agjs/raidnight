import { describe, expect, test } from "bun:test";
import { seenDropsOf } from "../../../src/lib/loot/loot-seen";

const QUALITY: Partial<Record<number, string>> = {
  50: "epic",
  51: "uncommon",
  52: "rare",
};

const judge = (
  loot: { itemId: number; itemName: string; bossId: number | null }[]
) =>
  seenDropsOf({
    loot,
    known: new Set([1, 2]),
    notLoot: new Set([90]),
    qualityOf: (itemId) => QUALITY[itemId] ?? null,
  });

describe("what a raid's loot table learns from a report", () => {
  test("an item the table has is nothing new", () => {
    expect(judge([{ itemId: 1, itemName: "Known Helm", bossId: 7 }])).toEqual({
      kept: [],
      skipped: [],
    });
  });

  test("an unknown item looted from a boss is kept, counted once per line", () => {
    const { kept } = judge([
      { itemId: 60, itemName: "Plans: Odd Blade", bossId: 7 },
      { itemId: 50, itemName: "New Epic", bossId: 8 },
      { itemId: 50, itemName: "New Epic", bossId: 8 },
    ]);

    expect(kept).toEqual([
      { itemId: 50, itemName: "New Epic", bossId: 8, times: 2 },
      { itemId: 60, itemName: "Plans: Odd Blade", bossId: 7, times: 1 },
    ]);
  });

  test("what an enchanter makes of gear is never kept, boss or not", () => {
    expect(
      judge([{ itemId: 90, itemName: "Nexus Crystal", bossId: 7 }])
    ).toEqual({
      kept: [],
      skipped: [{ itemId: 90, itemName: "Nexus Crystal", why: "not_loot" }],
    });
  });

  test("an item with no boss is not kept", () => {
    expect(
      judge([{ itemId: 61, itemName: "World Drop", bossId: null }]).skipped
    ).toEqual([{ itemId: 61, itemName: "World Drop", why: "no_boss" }]);
  });

  test("a line with a boss speaks for the item when another line has none", () => {
    const { kept, skipped } = judge([
      { itemId: 62, itemName: "Handed Twice", bossId: null },
      { itemId: 62, itemName: "Handed Twice", bossId: 9 },
    ]);

    expect(skipped).toEqual([]);
    expect(kept).toEqual([
      { itemId: 62, itemName: "Handed Twice", bossId: 9, times: 2 },
    ]);
  });

  test("an item known to be below rare is not kept; rare is", () => {
    const { kept, skipped } = judge([
      { itemId: 51, itemName: "Green Belt", bossId: 7 },
      { itemId: 52, itemName: "Blue Ring", bossId: 7 },
    ]);

    expect(kept.map((drop) => drop.itemId)).toEqual([52]);
    expect(skipped).toEqual([
      { itemId: 51, itemName: "Green Belt", why: "below_rare" },
    ]);
  });
});
