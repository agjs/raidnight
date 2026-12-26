import { describe, expect, test } from "bun:test";

import type { IItem } from "@/lib/loot/loot.types";

import { itemMeta } from "@/features/raid/components/LootListRow/LootListRow.utils";

const item: IItem = {
  id: 1,
  name: "Helm",
  quality: "epic",
  slot: "head",
  type: "plate",
  ilvl: 66,
  classes: [],
  bind: null,
  set: null,
  stats: {},
  level: null
};

describe("itemMeta", () => {
  test("joins slot, type and item level", () => {
    expect(itemMeta(item)).toBe("head · plate · item level 66");
  });

  test("leaves out what the item lacks", () => {
    expect(itemMeta({ ...item, type: null, ilvl: null })).toBe("head");
    expect(itemMeta({ ...item, type: "", ilvl: 0 })).toBe("head");
  });
});
