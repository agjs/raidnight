import { expect, test } from "bun:test";

import {
  iconNameOf,
  iconSource,
  itemKindOf
} from "@/components/core/GameIcon/GameIcon.utils";

test("reads the picture name from a name or an address", () => {
  expect(iconNameOf("https://host/icons/56/INV_Sword_04.jpg")).toBe(
    "inv_sword_04"
  );
  expect(iconNameOf("inv_misc.PNG")).toBe("inv_misc");
  expect(iconNameOf("bad name")).toBeNull();
  expect(iconNameOf("")).toBeNull();
  expect(iconNameOf(null)).toBeNull();
});

test("only the first host has pictures", () => {
  expect(iconSource("inv_misc", 0)).toBe(
    "https://render.worldofwarcraft.com/forever-eu/icons/56/inv_misc.jpg"
  );
  expect(iconSource("inv_misc", 1)).toBeNull();
});

test("finds the kind of an item from its words", () => {
  expect(itemKindOf("Sword")).toBe("weapon");
  expect(itemKindOf(null, "Chest")).toBe("armour");
  expect(itemKindOf("Ring")).toBe("trinket");
  expect(itemKindOf("Flask")).toBe("consumable");
  expect(itemKindOf("Pattern", "Boots")).toBe("recipe");
  expect(itemKindOf(undefined, null)).toBe("unknown");
});
