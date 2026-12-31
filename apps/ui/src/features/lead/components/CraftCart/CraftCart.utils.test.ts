import { describe, expect, test } from "bun:test";

import {
  catalogueOf,
  linesOf,
  orderCart,
  orderTab,
  parseCart,
  recipeFor,
  totalsOf,
  updateEntries
} from "./CraftCart.utils";

const maker = {
  characterId: "main",
  name: "Quill",
  surname: "Oak",
  cls: "Mage"
};
const recipe = {
  name: "Tonic",
  icon: null,
  type: null,
  rarity: null,
  use: null,
  skill: null,
  lines: [],
  needs: [{ name: "Lotus", count: 2 }],
  makes: 3,
  makers: [
    maker,
    { ...maker, characterId: "other", name: "Vexa", altName: "Willow" }
  ]
};
const guide = {
  professions: [
    {
      name: "Alchemy",
      players: 2,
      recipes: [recipe, { ...recipe, name: "Flask", makes: null }]
    }
  ]
};
const entry = { key: "Alchemy:Tonic", quantity: 4, makerId: null };

describe("crafting cart", () => {
  test("finds recommendations and search hits in the same list and excludes my own recipes", () => {
    const catalogue = catalogueOf(guide, ["main"]);

    expect(recipeFor(catalogue, { name: "tonic", craft: null })?.key).toBe(
      entry.key
    );
    expect(linesOf([entry], catalogue)).toMatchObject([{ makerId: "other" }]);
    expect(catalogueOf(guide, ["main", "other"]).size).toBe(0);
  });

  test("rounds up whole batches and combines the materials of different recipes", () => {
    const lines = linesOf(
      [entry, { ...entry, key: "Alchemy:Flask", quantity: 1 }],
      catalogueOf(guide, [])
    );

    expect(lines[0]?.materials).toEqual([{ name: "Lotus", count: 4 }]);
    expect(totalsOf(lines)).toEqual([{ name: "Lotus", count: 6 }]);
  });

  test("keeps a valid choice and forgets a crafter who no longer knows the recipe", () => {
    const catalogue = catalogueOf(guide, []);

    expect(
      linesOf([{ ...entry, makerId: "other" }], catalogue)[0]?.makerId
    ).toBe("other");
    expect(
      linesOf([{ ...entry, makerId: "gone" }], catalogue)[0]?.makerId
    ).toBeNull();
    expect(linesOf([entry], new Map())).toEqual([]);
  });

  test("a repeat add changes one line and removal empties it", () => {
    const changed = updateEntries([entry], { ...entry, quantity: 5 });

    expect(changed).toEqual([{ ...entry, quantity: 5 }]);
    expect(updateEntries(changed, { ...entry, quantity: 0 })).toEqual([]);
  });

  test("only restores valid lines once", () => {
    expect(parseCart("broken")).toEqual([]);
    expect(
      parseCart(
        JSON.stringify([entry, entry, null, { ...entry, quantity: -1 }])
      )
    ).toEqual([entry]);
  });
});

test("submits a complete selection with its retry id and no client-supplied customer or status", () => {
  const catalogue = catalogueOf(guide, []);
  const selected = { ...entry, makerId: "other" };

  expect(orderCart([], "batch")).toBeNull();
  expect(
    orderCart(
      linesOf([selected, { ...entry, key: "Alchemy:Flask" }], catalogue),
      "batch"
    )
  ).toBeNull();
  expect(orderCart(linesOf([selected], catalogue), "batch")).toEqual({
    batchId: "batch",
    items: [
      { makerId: "other", quantity: 4, profession: "Alchemy", recipe: "Tonic" }
    ]
  });
});

describe("crafting order tabs", () => {
  test("keeps open orders in the player's active list", () => {
    for (const status of ["pending", "accepted"] as const) {
      expect(orderTab(status, true)).toBe("incoming");
      expect(orderTab(status, false)).toBe("outgoing");
    }
  });

  test("archives finished orders for both players", () => {
    for (const status of ["completed", "declined"] as const) {
      expect(orderTab(status, true)).toBe("archived");
      expect(orderTab(status, false)).toBe("archived");
    }
  });
});
