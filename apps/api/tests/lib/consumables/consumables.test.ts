import { describe, expect, test } from "bun:test";
import {
  consumableSpecs,
  consumablesFor,
  specKey,
} from "../../../src/lib/consumables/consumables";
import { must } from "../../helpers/must";

describe("recommended consumables", () => {
  test("every spec we know has a list, keyed the way characters are stored", () => {
    expect(consumableSpecs().length).toBe(28);
    expect(specKey("Death Knight", "blood")).toBe("death_knight/blood");
    expect(consumablesFor(specKey("Warrior", "protection"))).not.toBeNull();
    expect(consumablesFor("warrior/nonsense")).toBeNull();
  });

  test("groups keep the guide's order, first choices first, and say who makes each item", () => {
    const groups = must(consumablesFor("mage/arcane"), "the mage groups");

    expect(groups.map((g) => g.key)).toEqual([
      "flask",
      "food",
      "potion",
      "weapon",
      "misc",
    ]);
    const flask = must(
      must(groups[0], "groups[0]").rows[0],
      "groups[0].rows[0]"
    ).options[0];

    expect(flask).toMatchObject({ name: "Flask of Supreme Power", best: true });
    expect(must(flask, "flask").item.craft).toBe("Alchemy");
    // an item no profession makes says so
    const ruby = must(
      must(
        groups.find((g) => g.key === "misc"),
        "the misc group"
      )
        .rows.flatMap((r) => r.options)
        .find((o) => o.name === "Mana Ruby"),
      "Mana Ruby"
    );

    expect(ruby.item.craft ?? null).toBeNull();

    for (const g of groups) {
      for (const r of g.rows) {
        expect(r.options.length).toBeGreaterThan(0);
      }
    }
  });
});
