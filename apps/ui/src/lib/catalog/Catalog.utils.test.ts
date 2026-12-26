import { describe, expect, test } from "bun:test";

import { toCatalog, toCatalogRaids } from "@/lib/catalog/Catalog.utils";

const raid = {
  key: "molten-core",
  name: "Molten Core",
  size: 40,
  bosses: 10,
  guideUrl: null,
  requires: ["Attunement"]
};

describe("toCatalog", () => {
  test("keys raids and gives each spec its class and role", () => {
    const catalog = toCatalog({
      raids: [raid],
      specs: [{ id: "priest/holy", cls: "priest", name: "Holy" }]
    });

    expect(catalog.raids.get("molten-core")).toEqual({
      name: "Molten Core",
      size: 40,
      guideUrl: null,
      requires: ["Attunement"]
    });
    expect(catalog.specs).toEqual([
      { id: "priest/holy", cls: "Priest", name: "Holy", role: "healer" }
    ]);
  });
});

describe("toCatalogRaids", () => {
  test("keeps what the raid picker shows", () => {
    expect(toCatalogRaids([raid])).toEqual([
      { key: "molten-core", name: "Molten Core", size: 40, bosses: 10 }
    ]);
  });
});
