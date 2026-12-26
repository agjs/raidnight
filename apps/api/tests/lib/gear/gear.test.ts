import { describe, expect, test } from "bun:test";
import {
  gearScoreOf,
  itemValue,
  enchantStats,
  wornItem,
} from "../../../src/lib/gear/gear";
import { type IGearItem } from "../../../src/lib/gear/gear.types";

const weights = {
  Strength: 1,
  Stamina: 0.25,
  Armor: 0.02,
  MeleeDps: 7.5,
  RangedDps: 2,
};

describe("gear score", () => {
  test("an item is the weighted sum of its stats for the spec", () => {
    const sword = {
      slot: "main hand",
      type: "Sword",
      stats: { strength: 20, stamina: 40, weapon_dps: 50 },
    };

    expect(itemValue(sword, weights).value).toBe(20 + 10 + 375);
  });

  test("a ranged weapon is valued by the ranged dps weight", () => {
    const bow = { slot: "ranged", type: "Bow", stats: { weapon_dps: 50 } };

    expect(itemValue(bow, weights).value).toBe(100);
  });

  test("the score is the sum over the equipped items, rounded", () => {
    const items: IGearItem[] = [
      { slot: "head", type: "Cloth", stats: { stamina: 10, armor: 500 } },
      { slot: "legs", type: "Cloth", stats: { strength: 3 } },
    ];

    expect(gearScoreOf(items, weights).score).toBe(Math.round(2.5 + 10 + 3));
  });

  test("a stat with no mapping is left out and reported, not guessed", () => {
    const items: IGearItem[] = [
      { slot: "neck", type: null, stats: { stamina: 4, equip_1: "proc" } },
    ];

    expect(gearScoreOf(items, weights)).toEqual({ score: 1, unmapped: [] });
    const odd: IGearItem[] = [
      { slot: "neck", type: null, stats: { stamina: 4, some_new_stat: 9 } },
    ];

    expect(gearScoreOf(odd, weights)).toEqual({
      score: 1,
      unmapped: ["some_new_stat"],
    });
  });
});

test("an enchant line adds only the stats it plainly names", () => {
  expect(enchantStats("Stamina +5 and Armor +40")).toEqual({
    stamina: 5,
    armor: 40,
  });
  expect(enchantStats("+4 All Stats")).toEqual({
    strength: 4,
    agility: 4,
    stamina: 4,
    intellect: 4,
    spirit: 4,
  });
  expect(enchantStats("Crusader")).toEqual({});
  expect(enchantStats(null)).toEqual({});
  expect(
    wornItem({
      slot: "chest",
      itemType: "Leather",
      stats: { stamina: 20 },
      enchant: "Stamina +5",
    }).stats
  ).toEqual({ stamina: 25 });
});
