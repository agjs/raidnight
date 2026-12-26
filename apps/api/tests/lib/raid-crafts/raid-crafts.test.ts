import { describe, expect, test } from "bun:test";
import { suppliesOf, supplyOf } from "../../../src/lib/raid-crafts/raid-crafts";
import { must } from "../../helpers/must";

describe("what a recipe is to a raid", () => {
  test("consumables are sorted by profession and name", () => {
    expect(supplyOf("Alchemy", "Flask of the Titans")).toBe("flasks");
    expect(supplyOf("Alchemy", "Elixir of the Mongoose")).toBe("elixirs");
    expect(supplyOf("Alchemy", "Greater Fire Protection Potion")).toBe(
      "potions"
    );
    expect(supplyOf("Enchanting", "Enchant Chest - Greater Stats")).toBe(
      "enchants"
    );
    expect(supplyOf("Enchanting", "Brilliant Wizard Oil")).toBe("oils");
    expect(supplyOf("Blacksmithing", "Dense Sharpening Stone")).toBe("stones");
    expect(supplyOf("Leatherworking", "Rugged Armor Kit")).toBe("kits");
    expect(supplyOf("Leatherworking", "Drums of Battle")).toBe("drums");
    expect(supplyOf("First Aid", "Heavy Runecloth Bandage")).toBe("bandages");
    expect(supplyOf("Cooking", "Smoked Sagefish")).toBe("food");
  });
  test("what a raid has no use for is in no kind", () => {
    expect(supplyOf("Leatherworking", "Dawn Treaders")).toBeNull();
    expect(supplyOf("Skinning", "Camp Chair")).toBeNull();
    expect(supplyOf("Fishing", "Fish Bowl")).toBeNull();
    // the same word in another profession is not that supply
    expect(supplyOf("Leatherworking", "Flask Holster")).toBeNull();
  });
  test("a character's recipes become kinds in a fixed order, each with its recipes by name", () => {
    const view = suppliesOf([
      { profession: "Cooking", name: "Tender Wolf Steak" },
      { profession: "Leatherworking", name: "Rugged Armor Kit" },
      { profession: "Leatherworking", name: "Heavy Armor Kit" },
      { profession: "Leatherworking", name: "Dawn Treaders" },
    ]);

    expect(view.map((v) => v.key)).toEqual(["kits", "food"]);
    expect(must(view[0], "view[0]").recipes).toEqual([
      "Heavy Armor Kit",
      "Rugged Armor Kit",
    ]);
  });
});
