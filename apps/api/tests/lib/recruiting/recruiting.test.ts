import { describe, expect, test } from "bun:test";
import {
  groupsOf,
  recruitingChoices,
  recruitingOf,
} from "../../../src/lib/recruiting/recruiting";
import { neededPlaces } from "../../../src/lib/shortage/shortage";

describe("what a community looks for", () => {
  test("a class is offered only in the roles it can play", () => {
    expect(groupsOf("Mage")).toEqual(["damage"]);
    expect(groupsOf("Druid")).toEqual(["tank", "healer", "damage"]);
    expect(groupsOf("Murloc")).toEqual([]);
    expect(recruitingChoices()).toHaveLength(9);
  });

  test("a list is saved in one order, whatever order it came in", () => {
    expect(
      recruitingOf([
        { cls: "Priest", group: "healer", level: "wanted" },
        { cls: "Warrior", group: "tank", level: "welcome" },
      ])
    ).toEqual({
      ok: true,
      wanted: [
        { cls: "Warrior", group: "tank", level: "welcome" },
        { cls: "Priest", group: "healer", level: "wanted" },
      ],
    });
  });

  test("a role the class cannot play, or the same one twice, is refused", () => {
    expect(
      recruitingOf([{ cls: "Mage", group: "healer", level: "wanted" }])
    ).toEqual({ ok: false, error: "Mage cannot play healer" });
    expect(
      recruitingOf([
        { cls: "Mage", group: "damage", level: "wanted" },
        { cls: "Mage", group: "damage", level: "welcome" },
      ])
    ).toMatchObject({ ok: false });
  });
});

describe("the places a raid still has open", () => {
  test("each role counts on the boss furthest from full, and sitting out fills nothing", () => {
    const need = { tank: 1, healer: 2, damage: 2 };

    expect(
      neededPlaces(
        [
          { id: 1, ...need },
          { id: 2, ...need },
        ],
        [
          { bossId: 1, role: "tank" },
          { bossId: 2, role: "tank" },
          { bossId: 1, role: "healer" },
          { bossId: 2, role: "out" },
          { bossId: 1, role: "melee" },
          { bossId: 1, role: "ranged" },
          { bossId: 2, role: "melee" },
        ]
      )
    ).toEqual([
      { group: "healer", short: 2 },
      { group: "damage", short: 1 },
    ]);
    expect(neededPlaces([], [])).toEqual([]);
  });
});
