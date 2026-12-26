import { describe, expect, test } from "bun:test";

import type { TCraftRecipeSource } from "@/features/lead/components/CraftRecipe/CraftRecipe.types";
import {
  briefOf,
  summaryOf,
  tipOf
} from "@/features/lead/components/CraftRecipe/CraftRecipe.utils";

const recipe: TCraftRecipeSource = {
  name: "Stew",
  icon: null,
  use: null,
  type: "Food",
  rarity: null,
  lines: [],
  needs: [],
  makes: null,
  skill: null,
  makers: []
};

describe("briefOf", () => {
  test("keeps the first sentence without the Use prefix", () => {
    expect(briefOf("Use: Restores health. Lasts an hour.")).toBe(
      "Restores health"
    );
    expect(briefOf("Glows.")).toBe("Glows");
  });

  test("names the buff food leaves", () => {
    expect(briefOf("Eat to become well fed and gain 12 Stamina.")).toBe(
      "Well fed: 12 Stamina"
    );
  });

  test("is empty without a use", () => {
    expect(briefOf(null)).toBe("");
    expect(briefOf("")).toBe("");
  });
});

describe("tipOf", () => {
  test("marks only Enchanting recipes as enchants", () => {
    expect(tipOf(recipe, "Enchanting").enchant).toBe(true);
    expect(tipOf(recipe, "Cooking")).toMatchObject({
      name: "Stew",
      craft: "Cooking",
      enchant: false
    });
  });
});

describe("summaryOf", () => {
  test("shortens a single use line", () => {
    expect(summaryOf({ ...recipe, lines: ["Use: Heals. More."] })).toBe(
      "Heals"
    );
  });

  test("joins lines and leaves out requirements", () => {
    expect(
      summaryOf({
        ...recipe,
        lines: ["Head", "+10 Armor", "Requires Level 60"]
      })
    ).toBe("Head · +10 Armor");
  });

  test("falls back to use, then needs, then type", () => {
    expect(summaryOf({ ...recipe, use: "Use: Shines." })).toBe("Shines");
    expect(
      summaryOf({
        ...recipe,
        needs: [
          { name: "Meat", count: 2 },
          { name: "Salt", count: 1 }
        ]
      })
    ).toBe("Made from 2 Meat, 1 Salt");
    expect(summaryOf(recipe)).toBe("Food");
    expect(summaryOf({ ...recipe, type: null })).toBe("");
  });
});
