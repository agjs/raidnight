import { MemoryRouter } from "react-router-dom";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CraftRecipeView } from "@/features/lead/components/CraftRecipe/CraftRecipe";
import type { TCraftRecipeSource } from "@/features/lead/components/CraftRecipe/CraftRecipe.types";
import {
  briefOf,
  summaryOf,
  tipOf
} from "@/features/lead/components/CraftRecipe/CraftRecipe.utils";

const RECIPE: TCraftRecipeSource = {
  name: "Flask of Titans",
  icon: null,
  use: "Use: Increases stamina by 40. Lasts an hour.",
  type: "Flasks",
  rarity: null,
  lines: [],
  needs: [{ name: "Titan Lotus", count: 2 }],
  makes: 1,
  skill: 300,
  makers: []
};

describe("CraftRecipeView", () => {
  test("shows the recipe name with its summary and the makers placeholder", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <CraftRecipeView
          view={{
            icon: null,
            craft: "Alchemy",
            tip: tipOf(RECIPE, "Alchemy"),
            summary: "Increases stamina by 40",
            makers: []
          }}
        />
      </MemoryRouter>
    );

    expect(html).toMatch(/<button[^>]*>Flask of Titans<\/button>/);
    expect(html).toContain("Increases stamina by 40");
  });
});

describe("CraftRecipe helpers", () => {
  test("keeps the first sentence of a use, without its prefix", () => {
    expect(briefOf("Use: Increases stamina by 40. Lasts an hour.")).toBe(
      "Increases stamina by 40"
    );
    expect(briefOf(null)).toBe("");
  });

  test("says what food leaves behind", () => {
    expect(briefOf("Well fed and gain 12 Stamina.")).toBe(
      "Well fed: 12 Stamina"
    );
  });

  test("falls back to what a recipe is made from", () => {
    expect(summaryOf({ ...RECIPE, use: null })).toBe("Made from 2 Titan Lotus");
  });

  test("marks enchants so their tooltip reads as an enchant", () => {
    expect(tipOf(RECIPE, "Enchanting").enchant).toBe(true);
    expect(tipOf(RECIPE, "Alchemy").enchant).toBe(false);
  });
});
