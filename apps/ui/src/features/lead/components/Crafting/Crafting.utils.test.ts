import { describe, expect, test } from "bun:test";

import type { ICraftGuide } from "@/features/lead/Lead.types";
import { COPY } from "@/features/lead/components/Crafting/Crafting.constants";
import {
  classOfKey,
  countOf,
  countsDetail,
  madeProfessions,
  mineKeysOf,
  splitKey,
  titleOf
} from "@/features/lead/components/Crafting/Crafting.utils";

const guide: ICraftGuide = {
  spec: "mage/fire",
  yours: null,
  second: null,
  specs: [],
  players: 0,
  known: 0,
  source: "",
  fetched: "",
  groups: [],
  professions: [
    { name: "Cooking", players: 1, recipes: [] },
    {
      name: "Alchemy",
      players: 1,
      recipes: [
        {
          name: "Elixir",
          icon: null,
          use: null,
          type: null,
          rarity: null,
          lines: [],
          needs: [],
          makes: null,
          skill: null,
          makers: []
        }
      ]
    }
  ]
};

describe("splitKey", () => {
  test("splits class and spec", () => {
    expect(splitKey("rogue/subtlety")).toEqual({
      cls: "rogue",
      name: "subtlety"
    });
    expect(splitKey("")).toEqual({ cls: "", name: "" });
  });
});

describe("titleOf", () => {
  test("capitalises each word", () => {
    expect(titleOf("fire_mage")).toBe("Fire Mage");
  });
});

describe("countOf", () => {
  test("pluralises", () => {
    expect(countOf(1, "recipe")).toBe("1 recipe");
    expect(countOf(0, "recipe")).toBe("0 recipes");
  });
});

describe("countsDetail", () => {
  test("joins both counts", () => {
    expect(countsDetail(2, 1)).toBe(
      `2 ${COPY.recipeWord}s · 1 ${COPY.playerWord}`
    );
  });
});

describe("classOfKey", () => {
  test("finds a class by its key word", () => {
    expect(classOfKey("warlock")).toBe("Warlock");
    expect(classOfKey("bard")).toBeUndefined();
  });
});

describe("madeProfessions", () => {
  test("keeps professions that have recipes", () => {
    expect(madeProfessions(guide).map((item) => item.name)).toEqual([
      "Alchemy"
    ]);
  });
});

describe("mineKeysOf", () => {
  test("uses the player's specs without repeats", () => {
    expect(
      mineKeysOf({ ...guide, yours: "mage/frost", second: "mage/arcane" })
    ).toEqual(["mage/frost", "mage/arcane"]);
    expect(
      mineKeysOf({ ...guide, yours: "mage/frost", second: "mage/frost" })
    ).toEqual(["mage/frost"]);
  });

  test("falls back to the shown spec", () => {
    expect(mineKeysOf(guide)).toEqual(["mage/fire"]);
  });
});
