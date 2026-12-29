import { expect, test } from "bun:test";

import type { IItem } from "@/lib/loot/loot.types";

import { TOOLTIP_LINE_CLASS } from "@/components/core/ItemTooltip/ItemTooltip.constants";
import {
  isKnownQuality,
  itemColour,
  keyedItems,
  tipGoesAbove,
  tipLeft,
  tooltipRows
} from "@/components/core/ItemTooltip/ItemTooltip.utils";

const item: IItem = {
  id: 1,
  name: "Helm",
  quality: "epic",
  slot: "head",
  type: "plate",
  ilvl: 120,
  classes: ["warrior"],
  bind: null,
  set: null,
  stats: {},
  level: null
};

test("colours known qualities and defaults the rest", () => {
  expect(isKnownQuality("rare")).toBe(true);
  expect(isKnownQuality("junk")).toBe(false);
  expect(itemColour("rare")).toBe("#5aa9ff");
  expect(itemColour("junk")).toBe("#f5f2e9");
});

test("keys repeated labels by occurrence", () => {
  expect(keyedItems(["a", "b", "a"], (s) => s).map((r) => r.key)).toEqual([
    "a#0",
    "b#0",
    "a#1"
  ]);
});

test("turns tooltip lines into drawable rows", () => {
  expect(tooltipRows(item, "Onyxia")).toEqual([
    {
      key: "gold|Item Level 120#0",
      kind: "line",
      className: TOOLTIP_LINE_CLASS.gold,
      text: "Item Level 120"
    },
    { key: "split|Head|Plate#0", kind: "split", left: "Head", right: "Plate" },
    {
      key: "muted|Drops from Onyxia#0",
      kind: "line",
      className: TOOLTIP_LINE_CLASS.muted,
      text: "Drops from Onyxia"
    }
  ]);
});

test("keeps the tooltip inside both window edges", () => {
  expect(tipLeft(100, 1000)).toBe(100);
  expect(tipLeft(900, 1000)).toBe(692);
  expect(tipLeft(-5, 1000)).toBe(8);
  expect(tipLeft(undefined, 1000)).toBe(8);
  expect(tipLeft(100, 200)).toBe(8);
});

test("a tooltip opens above a name in the lower half of the window, so all of it stays on screen", () => {
  expect(tipGoesAbove(700, 900)).toBe(true);
  expect(tipGoesAbove(200, 900)).toBe(false);
  expect(tipGoesAbove(undefined, 900)).toBe(false);
});
