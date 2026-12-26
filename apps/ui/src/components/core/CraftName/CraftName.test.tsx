import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CraftName } from "@/components/core/CraftName/CraftName";
import type { ICraftTip } from "@/components/core/CraftName/CraftName.types";
import {
  craftLines,
  isEffectLine,
  isPresent,
  madeFromLabel,
  materialsLine,
  rarityColour,
  sourceLine
} from "@/components/core/CraftName/CraftName.utils";

const BASE: ICraftTip = { name: "Flask of Power", makers: [] };

test("a consumable without recipe lines says what it does", () => {
  expect(craftLines({ ...BASE, use: "Restores mana" })).toEqual([
    "Use: Restores mana"
  ]);
});

test("an enchant's effect is shown as it is, not as a use", () => {
  expect(craftLines({ ...BASE, use: "+20 Stamina", enchant: true })).toEqual([
    "+20 Stamina"
  ]);
});

test("ready lines win over the use", () => {
  expect(
    craftLines({ ...BASE, lines: ["Equip: +5 Haste"], use: "ignored" })
  ).toEqual(["Equip: +5 Haste"]);
});

test("effect lines are the ones that start with a use word", () => {
  expect(isEffectLine("Use: Heals")).toBe(true);
  expect(isEffectLine("Chance on hit: 10%")).toBe(true);
  expect(isEffectLine("Made of linen")).toBe(false);
});

test("the source is the profession with its skill, or where it comes from", () => {
  expect(sourceLine({ ...BASE, craft: "Alchemy", skill: 300 })).toBe(
    "Alchemy (300)"
  );
  expect(sourceLine({ ...BASE, craft: "Alchemy", skill: 0 })).toBe("Alchemy");
  expect(sourceLine({ ...BASE, from: "Drops from Boss" })).toBe(
    "Drops from Boss"
  );
  expect(sourceLine({ ...BASE, from: "" })).toBe("Not crafted by players");
});

test("materials and what one craft makes", () => {
  expect(madeFromLabel(3)).toBe("Made from, makes 3");
  expect(madeFromLabel(null)).toBe("Made from");
  expect(
    materialsLine([
      { name: "Iron Bar", count: 2 },
      { name: "Coal", count: 1 }
    ])
  ).toBe("2 Iron Bar, 1 Coal");
});

test("only a value that was given and is not empty or zero counts", () => {
  expect(isPresent(undefined)).toBe(false);
  expect(isPresent("")).toBe(false);
  expect(isPresent(0)).toBe(false);
  expect(isPresent("x")).toBe(true);
});

test("rarity colours and unknown rarities", () => {
  expect(rarityColour("epic")).toBe("#c77dff");
  expect(rarityColour("grey")).toBeUndefined();
  expect(rarityColour(null)).toBeUndefined();
});

test("the name renders closed, in its rarity colour", () => {
  const html = renderToStaticMarkup(
    <CraftName item={{ ...BASE, rarity: "rare" }} />
  );

  expect(html).toMatch(/class="[^"]*\bcraftname\b/);
  expect(html).toContain("color:#5aa9ff");
  expect(html).toContain("Flask of Power</button>");
});
