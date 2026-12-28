import { describe, expect, test } from "bun:test";
import {
  gearScoreOf,
  gearSummaryOf,
  isTwoHand,
  itemGearScore,
} from "../../../src/lib/gear/gear";
import { type IWornPiece } from "../../../src/lib/gear/gear.types";

function piece(
  slot: string,
  itemLevel: number | null,
  quality: string | null,
  twoHand = false
): IWornPiece {
  return { slot, itemLevel, quality, twoHand };
}

const ALL_SLOTS = [
  "head",
  "neck",
  "shoulder",
  "back",
  "chest",
  "wrist",
  "hands",
  "waist",
  "legs",
  "feet",
  "finger_1",
  "finger_2",
  "trinket_1",
  "trinket_2",
  "main_hand",
  "off_hand",
  "ranged",
];

describe("the score of one item", () => {
  test("an epic below item level 100 uses its own table", () => {
    // (76 - 0.25) / 1.6275 = 46.54; x 1.8618 = 86.66
    expect(itemGearScore(piece("head", 76, "Epic"))).toBe(86);
  });

  test("an epic from item level 100 to 167 uses the low table, from 168 the high one", () => {
    // (100 - 26) / 1.2 = 61.67; x 1.8618 = 114.81
    expect(itemGearScore(piece("head", 100, "Epic"))).toBe(114);
    // (167 - 26) / 1.2 = 117.5; x 1.8618 = 218.76
    expect(itemGearScore(piece("head", 167, "Epic"))).toBe(218);
    // (200 - 91.45) / 0.65 = 167; x 1.8618 = 310.92
    expect(itemGearScore(piece("head", 200, "Epic"))).toBe(310);
  });

  test("a rare uses the low table below item level 148 and the high one from there", () => {
    // (60 - 0.75) / 1.8 = 32.92; x 1.8618 = 61.28
    expect(itemGearScore(piece("head", 60, "Rare"))).toBe(61);
    // (150 - 81.375) / 0.8125 = 84.46; x 1.8618 = 157.25
    expect(itemGearScore(piece("head", 150, "Rare"))).toBe(157);
  });

  test("an uncommon item uses the low table below item level 138 and the high one from there", () => {
    // (50 - 8) / 2 = 21; x 1.8618 = 39.10
    expect(itemGearScore(piece("head", 50, "Uncommon"))).toBe(39);
    // (140 - 73) / 1 = 67; x 1.8618 = 124.74
    expect(itemGearScore(piece("head", 140, "Uncommon"))).toBe(124);
  });

  test("a legendary scores as an epic times 1.3", () => {
    // (80 - 0.25) / 1.6275 = 49.00; x 1.8618 = 91.23; x 1.3 = 118.60
    expect(itemGearScore(piece("head", 80, "Legendary"))).toBe(118);
  });

  test("a grey or white item scores as an uncommon one times 0.005", () => {
    // 21 x 1.8618 x 0.005 = 0.20
    expect(itemGearScore(piece("head", 50, "Common"))).toBe(0);
    // (1000 - 73) / 1 = 927; x 1.8618 x 0.005 = 8.63
    expect(itemGearScore(piece("head", 1000, "Common"))).toBe(8);
    expect(itemGearScore(piece("head", 1000, "Poor"))).toBe(8);
  });

  test("the score is never below zero", () => {
    // (5 - 8) / 2 is negative
    expect(itemGearScore(piece("head", 5, "Uncommon"))).toBe(0);
  });

  test("the slot decides how much the item counts", () => {
    // an item level 76 epic is 86.66 before the slot
    expect(itemGearScore(piece("chest", 76, "Epic"))).toBe(86);
    expect(itemGearScore(piece("legs", 76, "Epic"))).toBe(86);
    expect(itemGearScore(piece("main_hand", 76, "Epic"))).toBe(86);
    expect(itemGearScore(piece("off_hand", 76, "Epic"))).toBe(86);
    // x 0.75 = 64.99
    expect(itemGearScore(piece("shoulder", 76, "Epic"))).toBe(64);
    expect(itemGearScore(piece("waist", 76, "Epic"))).toBe(64);
    expect(itemGearScore(piece("feet", 76, "Epic"))).toBe(64);
    expect(itemGearScore(piece("hands", 76, "Epic"))).toBe(64);
    // x 0.5625 = 48.74
    expect(itemGearScore(piece("neck", 76, "Epic"))).toBe(48);
    expect(itemGearScore(piece("wrist", 76, "Epic"))).toBe(48);
    expect(itemGearScore(piece("finger_2", 76, "Epic"))).toBe(48);
    expect(itemGearScore(piece("trinket_1", 76, "Epic"))).toBe(48);
    expect(itemGearScore(piece("back", 76, "Epic"))).toBe(48);
    // x 0.3164 = 27.42
    expect(itemGearScore(piece("ranged", 76, "Epic"))).toBe(27);
  });

  test("a two-handed weapon counts double; the mark means nothing outside the weapon slots", () => {
    // 86.66 x 2 = 173.31
    expect(itemGearScore(piece("main_hand", 76, "Epic", true))).toBe(173);
    expect(itemGearScore(piece("head", 76, "Epic", true))).toBe(86);
  });

  test("a shirt, a tabard or an unknown slot counts for nothing", () => {
    expect(itemGearScore(piece("shirt", 76, "Epic"))).toBe(0);
    expect(itemGearScore(piece("tabard", 76, "Epic"))).toBe(0);
    expect(itemGearScore(piece("somewhere", 76, "Epic"))).toBe(0);
  });

  test("an item with no item level, no quality or an unknown quality scores 0", () => {
    expect(itemGearScore(piece("head", null, "Epic"))).toBe(0);
    expect(itemGearScore(piece("head", 76, null))).toBe(0);
    expect(itemGearScore(piece("head", 76, "Artifact"))).toBe(0);
  });

  test("the quality is read whatever its capitals", () => {
    expect(itemGearScore(piece("head", 76, "epic"))).toBe(86);
  });
});

describe("the score of a character", () => {
  test("is the sum of the worn items", () => {
    const worn = ALL_SLOTS.map((slot) => piece(slot, 76, "Epic"));

    // 5 x 86 + 4 x 64 + 7 x 48 + 27
    expect(gearScoreOf(worn, "Warrior")).toBe(1049);
  });

  test("is the same for every class but the hunter", () => {
    const worn = [piece("main_hand", 76, "Epic"), piece("ranged", 76, "Epic")];

    expect(gearScoreOf(worn, "Warrior")).toBe(113);
    expect(gearScoreOf(worn, "Druid")).toBe(113);
  });

  test("a hunter's melee weapons count little and the ranged weapon much", () => {
    // main hand 86 x 0.3164 = 27.21; ranged 27 x 5.3224 = 143.70; together 170.91
    expect(
      gearScoreOf(
        [piece("main_hand", 76, "Epic"), piece("ranged", 76, "Epic")],
        "Hunter"
      )
    ).toBe(170);
    // off hand 86 x 0.3164 = 27.21
    expect(gearScoreOf([piece("off_hand", 76, "Epic")], "hunter")).toBe(27);
    // two-hand 173 x 0.3164 = 54.74
    expect(gearScoreOf([piece("main_hand", 76, "Epic", true)], "Hunter")).toBe(
      54
    );
    // the other slots are as for everyone
    expect(gearScoreOf([piece("head", 76, "Epic")], "Hunter")).toBe(86);
  });

  test("items that cannot be scored add nothing; no items is 0", () => {
    expect(
      gearScoreOf(
        [piece("head", 76, "Epic"), piece("legs", null, "Epic")],
        "Mage"
      )
    ).toBe(86);
    expect(gearScoreOf([], "Mage")).toBe(0);
  });
});

describe("the score with items whose level is not known", () => {
  test("every item known: the sum, the average item level, nothing guessed", () => {
    const worn = [piece("head", 70, "Epic"), piece("neck", 61, "Rare")];

    // head 79; neck (61 - 0.75) / 1.8 x 1.8618 = 62.32, x 0.5625 = 35.05
    expect(gearSummaryOf(worn, "Mage")).toEqual({
      score: 114,
      itemLevel: 65.5,
      unknown: 0,
    });
    expect(gearSummaryOf(worn, "Mage").score).toBe(gearScoreOf(worn, "Mage"));
  });

  test("an unknown item counts as the average of the known ones, for the weight of its slot", () => {
    const known = ALL_SLOTS.filter((slot) => slot !== "trinket_2").map((slot) =>
      piece(slot, 76, "Epic")
    );
    const all = ALL_SLOTS.map((slot) => piece(slot, 76, "Epic"));
    const withUnknown = [...known, piece("trinket_2", null, "Rare")];

    // the whole set scores 1049, and with one trinket guessed from the fifteen others it still does
    expect(gearSummaryOf(all, "Warrior").score).toBe(1049);
    expect(gearSummaryOf(withUnknown, "Warrior")).toEqual({
      score: 1049,
      itemLevel: 76,
      unknown: 1,
    });
    // it is not counted as nothing: that would be 48 lower
    expect(gearScoreOf(withUnknown, "Warrior")).toBe(1001);
  });

  test("a hunter's unknown ranged weapon is guessed at the weight a hunter's ranged weapon has", () => {
    const worn = [piece("head", 76, "Epic"), piece("ranged", null, null)];

    // head 86 for weight 1; ranged weight 0.3164 x 5.3224 = 1.684: 86 + 144.8
    expect(gearSummaryOf(worn, "Hunter").score).toBe(230);
    // for anyone else the ranged slot weighs 0.3164: 86 + 27.2
    expect(gearSummaryOf(worn, "Mage").score).toBe(113);
  });

  test("no item known: no score and no average, however many are worn", () => {
    expect(
      gearSummaryOf(
        [piece("head", null, "Epic"), piece("legs", 76, null)],
        "Mage"
      )
    ).toEqual({ score: null, itemLevel: null, unknown: 2 });
    expect(gearSummaryOf([], "Mage")).toEqual({
      score: null,
      itemLevel: null,
      unknown: 0,
    });
  });

  test("a shirt or a tabard is not gear: not scored, not averaged, not unknown", () => {
    expect(
      gearSummaryOf(
        [
          piece("head", 76, "Epic"),
          piece("shirt", 1, "Common"),
          piece("tabard", null, null),
        ],
        "Mage"
      )
    ).toEqual({ score: 86, itemLevel: 76, unknown: 0 });
  });
});

describe("a two-handed weapon is told by its tooltip", () => {
  test("the slot line says Two-Hand, next to the item type or alone", () => {
    expect(
      isTwoHand([
        { kind: "plain", text: "Binds when picked up" },
        { kind: "split", left: "Two-Hand", right: "Axe" },
      ])
    ).toBe(true);
    expect(isTwoHand([{ kind: "plain", text: "Two-Hand" }])).toBe(true);
  });

  test("any other weapon, or a tooltip that was never read, is not", () => {
    expect(
      isTwoHand([{ kind: "split", left: "One-Hand", right: "Sword" }])
    ).toBe(false);
    expect(
      isTwoHand([{ kind: "split", left: "Main Hand", right: "Two-Hand" }])
    ).toBe(false);
    expect(isTwoHand([])).toBe(false);
    expect(isTwoHand(null)).toBe(false);
  });
});
