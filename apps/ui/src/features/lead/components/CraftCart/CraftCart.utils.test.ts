import { describe, expect, test } from "bun:test";

import {
  catalogueOf,
  linesOf,
  ordersFor,
  parseCart,
  recipeFor,
  respondTo,
  totalsOf,
  updateEntries,
  validOrder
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

describe("crafting orders", () => {
  const customer = { id: "buyer", firstName: "Quill" };
  const item = { ...entry, makerId: "other" };
  const orders = ordersFor([item], customer, "first");
  const id = "first:Alchemy:Tonic";

  test("requires a crafter for every item and keeps repeat orders separate", () => {
    expect(ordersFor([item, entry], customer, "first")).toEqual([]);
    expect(
      ordersFor([{ ...item, makerId: customer.id }], customer, "first")
    ).toEqual([]);
    expect(ordersFor([item], customer, "second")).not.toEqual(orders);
    expect(orders).toEqual([{ ...item, customer, id, status: "pending" }]);
  });

  test("only the chosen crafter can accept, then complete", () => {
    expect(respondTo(orders, ["buyer"], id, "accepted")).toEqual(orders);
    expect(respondTo(orders, ["other"], id, "completed")).toEqual(orders);
    const accepted = respondTo(orders, ["other"], id, "accepted");

    expect(accepted[0]?.status).toBe("accepted");
    expect(respondTo(accepted, ["other"], id, "completed")[0]?.status).toBe(
      "completed"
    );
  });

  test("declined orders stay declined and invalid data is ignored", () => {
    const declined = respondTo(orders, ["other"], id, "declined");

    expect(declined[0]?.status).toBe("declined");
    expect(respondTo(declined, ["other"], id, "accepted")).toEqual(declined);
    expect(validOrder(declined[0])).toBe(true);
    expect(validOrder({ ...declined[0], status: "bogus" })).toBe(false);
    expect(validOrder({ ...declined[0], customer: null })).toBe(false);
  });
});
