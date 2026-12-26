import { expect, test } from "bun:test";

import type { ICraftTip } from "@/components/core/CraftName/CraftName.types";
import {
  classNameColour,
  craftLines,
  isEffectLine,
  isPresent,
  madeFromLabel,
  materialsLine,
  rarityColour,
  sourceLine
} from "@/components/core/CraftName/CraftName.utils";

const item: ICraftTip = { name: "Flask", makers: [] };

test("empty, zero and missing values are not present", () => {
  expect(isPresent("a")).toBe(true);
  expect(isPresent(2)).toBe(true);
  expect(isPresent("")).toBe(false);
  expect(isPresent(0)).toBe(false);
  expect(isPresent(null)).toBe(false);
  expect(isPresent(undefined)).toBe(false);
});

test("colours exist only for known rarities and classes", () => {
  expect(rarityColour("epic")).toBe("#c77dff");
  expect(rarityColour("toString")).toBeUndefined();
  expect(rarityColour(null)).toBeUndefined();
  expect(classNameColour("Mage")).toBe("#3FC7EB");
  expect(classNameColour("Bard")).toBeUndefined();
});

test("craft lines prefer ready lines, then the use text", () => {
  expect(craftLines({ ...item, lines: ["A"], use: "B" })).toEqual(["A"]);
  expect(craftLines({ ...item, lines: [], use: "Heals" })).toEqual([
    "Use: Heals"
  ]);
  expect(craftLines({ ...item, use: "+5", enchant: true })).toEqual(["+5"]);
  expect(craftLines(item)).toEqual([]);
});

test("effect lines start with an effect word", () => {
  expect(isEffectLine("Use: heals")).toBe(true);
  expect(isEffectLine("Chance on hit: burns")).toBe(true);
  expect(isEffectLine("Used by mages")).toBe(false);
});

test("materials and amounts are worded", () => {
  expect(madeFromLabel(5)).toBe("Made from, makes 5");
  expect(madeFromLabel(null)).toBe("Made from");
  expect(
    materialsLine([
      { name: "Iron Bar", count: 2 },
      { name: "Coal", count: 1 }
    ])
  ).toBe("2 Iron Bar, 1 Coal");
  expect(materialsLine([])).toBe("");
});

test("the source is the profession, else where it comes from", () => {
  expect(sourceLine({ ...item, craft: "Alchemy", skill: 300 })).toBe(
    "Alchemy (300)"
  );
  expect(sourceLine({ ...item, craft: "Alchemy" })).toBe("Alchemy");
  expect(sourceLine({ ...item, from: "Vendor" })).toBe("Vendor");
  expect(sourceLine(item)).toBe("Not crafted by players");
});
