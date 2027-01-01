import { describe, expect, test } from "bun:test";
import {
  bisSummary,
  categoryOf,
  statScore,
  surveyLoot,
  wornInSlot,
} from "../../../src/lib/loot/loot";
import { type ILootItem, type IWorn } from "../../../src/lib/loot/loot.types";
import { must } from "../../helpers/must";

const weights = {
  Strength: 1,
  Stamina: 0.5,
  Ap: 0.2,
  HitRating: 3,
  MeleeDps: 4,
  Healing: 0.1,
  SpellDamage: 0,
};

const item = (
  id: number,
  slot: string,
  stats: Record<string, number | string>,
  extra: Partial<ILootItem> = {}
): ILootItem => ({
  id,
  name: `Item ${id}`,
  slot,
  classes: ["warrior", "paladin"],
  onlyClasses: null,
  stats,
  bossPosition: 0,
  ...extra,
});

// The row for one item; the test fails when the list has none for it.
function rowFor<T extends { itemId: number }>(
  rows: readonly T[],
  itemId: number
): T {
  return must(
    rows.find((row) => row.itemId === itemId),
    `the row for item ${itemId}`
  );
}

describe("stat score", () => {
  test("weighted sum of numeric stats", () => {
    expect(
      statScore(item(1, "chest", { strength: 10, stamina: 4, hit: 1 }), {
        Strength: 1,
        Stamina: 0.5,
        HitRating: 3,
      })
    ).toBe(10 + 2 + 3);
  });
  test("weapon dps uses the melee or ranged weight by slot", () => {
    expect(statScore(item(2, "one-hand", { weapon_dps: 50 }), weights)).toBe(
      200
    );
    expect(
      statScore(item(3, "ranged", { weapon_dps: 40 }), {
        RangedDps: 2,
        MeleeDps: 9,
      })
    ).toBe(80);
  });
  test("spell power counts toward healing and damage only when they are not given", () => {
    expect(
      statScore(item(4, "chest", { spell_power: 10 }), {
        SpellDamage: 2,
        Healing: 1,
      })
    ).toBe(30);
    expect(
      statScore(item(5, "chest", { spell_power: 10, spell_healing: 6 }), {
        SpellDamage: 2,
        Healing: 1,
      })
    ).toBe(26);
  });
  test("text stats and unknown stats are ignored", () => {
    expect(
      statScore(item(6, "chest", { equip_1: "Something", fancy: 9 }), weights)
    ).toBe(0);
  });
  test("categories group slots", () => {
    expect(categoryOf("chest")).toBe("armor");
    expect(categoryOf("token")).toBe("token");
    expect(categoryOf("neck")).toBe("jewel");
    expect(categoryOf("nonsense")).toBe("other");
  });
});

describe("survey", () => {
  const rows = surveyLoot(
    [
      item(10, "chest", { strength: 100 }),
      item(11, "chest", { strength: 90 }),
      item(12, "chest", { strength: 50 }),
      item(13, "chest", { strength: 999 }, { classes: ["mage"] }),
      item(14, "token", { stamina: 1 }),
      item(15, "trinket", { strength: 10 }, { onlyClasses: ["Paladin"] }),
    ],
    { class: "Warrior", weights: { Strength: 1, Stamina: 1 } }
  );
  const byId = (id: number) => rowFor(rows, id);

  test("items the class cannot use score nothing and are never suggested", () => {
    expect(byId(13)).toMatchObject({
      canUse: false,
      score: 0,
      best: false,
      tag: null,
    });
    expect(byId(15).canUse).toBe(false);
  });

  test("top two per slot within 80% of the best are suggested", () => {
    expect(byId(10)).toMatchObject({ best: true, tag: "Best chest" });
    expect(byId(11)).toMatchObject({ best: true, tag: "2nd best chest" });
    expect(byId(12)).toMatchObject({ best: false, tag: null });
  });

  test("tier tokens are always suggested for a class that can use them", () => {
    expect(byId(14)).toMatchObject({ best: true, tag: "Your tier token" });
  });
});

describe("best in slot", () => {
  const items = [
    item(20, "chest", { strength: 50 }),
    item(21, "chest", { strength: 100 }),
    item(22, "chest", { strength: 40 }, { classes: ["mage"] }),
    item(23, "token", { stamina: 1 }),
    item(24, "neck", { strength: 1 }),
  ];
  const rows = surveyLoot(items, {
    class: "Warrior",
    weights: { Strength: 1 },
    bestInSlot: new Set([20, 22, 23]),
  });
  const byId = (id: number) => rowFor(rows, id);

  test("a usable best-in-slot item is flagged, suggested and tagged", () => {
    expect(byId(20)).toMatchObject({
      bestInSlot: true,
      best: true,
      tag: "Best in slot",
    });
  });

  test("best in slot is only for usable items", () => {
    expect(byId(22)).toMatchObject({
      canUse: false,
      bestInSlot: false,
      best: false,
      tag: null,
    });
  });

  test("the best-in-slot tag does not replace the tier token tag", () => {
    expect(byId(23)).toMatchObject({
      bestInSlot: true,
      best: true,
      tag: "Your tier token",
    });
  });

  test("a non-listed item still gets the score ranking", () => {
    expect(byId(21)).toMatchObject({
      bestInSlot: false,
      best: true,
    });
    expect(must(byId(21), "item 21").tag).toMatch(/Best chest/);
  });

  test("summary counts the whole list and the pieces that drop in this raid", () => {
    const list = [
      { itemId: 20 },
      { itemId: 21 },
      { itemId: 999 },
      { itemId: null },
      { itemId: 20 },
    ];

    expect(bisSummary(list, new Set([20, 999]))).toEqual({
      total: 5,
      inRaid: 2,
    });
    expect(bisSummary([], new Set())).toEqual({ total: 0, inRaid: 0 });
  });
});

function equipped(slot: string, itemId: number, stamina: number): IWorn {
  return { slot, itemId, name: `Worn ${itemId}`, stats: { stamina } };
}

test("with worn gear known, only what beats it is suggested, and a worn piece never is", () => {
  const w = { Stamina: 1 };
  const piece = (id: number, slot: string, stamina: number): ILootItem => ({
    id,
    name: `i${id}`,
    slot,
    classes: ["warrior"],
    onlyClasses: null,
    stats: { stamina },
    bossPosition: 1,
  });
  const items = [
    piece(1, "head", 30),
    piece(2, "head", 20),
    piece(3, "head", 10),
    piece(4, "finger", 12),
    piece(5, "trinket", 5),
  ];
  const worn = [
    equipped("head", 99, 15),
    equipped("finger_1", 98, 20),
    equipped("finger_2", 97, 8),
    equipped("trinket_1", 96, 50),
    equipped("trinket_2", 95, 50),
  ];
  const by = new Map(
    surveyLoot(items, { class: "warrior", weights: w, worn }).map((r) => [
      r.itemId,
      r,
    ])
  );

  expect(must(by.get(1), "item 1")).toMatchObject({
    tag: "Best upgrade: head",
    upgrade: { percent: 100, over: "Worn 99" },
  });
  expect(must(by.get(4), "ring").upgrade).toEqual({
    percent: 50,
    over: "Worn 97",
  });
  expect(must(by.get(5), "trinket").upgrade).toBeNull();
  expect(must(by.get(2), "item 2").best).toBe(false); // beats the worn 15, but is under four fifths of the best
  expect(must(by.get(3), "item 3").best).toBe(false); // worse than what is worn
  expect(must(by.get(4), "item 4").best).toBe(true); // beats the weaker of the two rings
  expect(must(by.get(5), "item 5").best).toBe(true); // trinkets are not compared
  expect(
    wornInSlot(
      "two-hand",
      [equipped("main_hand", 1, 10), equipped("off_hand", 2, 5)],
      w
    )
  ).toEqual({ score: 15, over: null });
  // a best-in-slot piece that is already worn is shown as worn, not suggested
  const mine = surveyLoot([piece(1, "head", 30)], {
    class: "warrior",
    weights: w,
    bestInSlot: new Set([1]),
    worn: [equipped("head", 1, 30)],
  })[0];

  expect(must(mine, "mine").upgrade).toBeNull();
  expect(must(mine, "mine").best).toBe(false);
  expect(must(mine, "mine").tag).toBe("You wear this");
});

describe("estimated upgrades", () => {
  const ring = item(11, "finger", { stamina: 15 });
  const helm = item(12, "head", { stamina: 20, strength: 10 });
  const gain = (drop: ILootItem, worn: IWorn[]) =>
    rowFor(
      surveyLoot([drop], {
        class: "Warrior",
        weights,
        worn,
        bestInSlot: new Set([drop.id]),
      }),
      drop.id
    ).upgrade;

  test("compares weighted stats on a best-in-slot drop and skips ties and downgrades", () => {
    expect(gain(helm, [equipped("head", 1, 32)])).toEqual({
      percent: 25,
      over: "Worn 1",
    });
    expect(gain(helm, [equipped("head", 1, 40)])).toBeNull();
    expect(gain(helm, [equipped("head", 1, 42)])).toBeNull();
  });

  test("needs a positive baseline in every ring slot", () => {
    const first = equipped("finger_1", 1, 12);
    const second = equipped("finger_2", 2, 25);

    expect(gain(ring, [])).toBeNull();
    expect(gain(ring, [first])).toBeNull();

    const unknown: IWorn["stats"][] = [
      null,
      {},
      { stamina: 0 },
      { intellect: 3 },
    ];

    for (const stats of unknown) {
      expect(gain(ring, [first, { ...second, stats }])).toBeNull();
    }
  });

  test("does not price hand swaps, tokens or written effects", () => {
    const worn = [equipped("main_hand", 1, 5), equipped("off_hand", 2, 10)];

    for (const slot of [
      "two-hand",
      "one-hand",
      "main hand",
      "held in off-hand",
      "off hand",
      "token",
    ]) {
      expect(gain({ ...helm, slot }, worn)).toBeNull();
    }

    const effect = { stamina: 10, equip_1: "A chance to deal extra damage" };
    const hat = equipped("head", 1, 5);

    expect(gain({ ...helm, stats: effect }, [hat])).toBeNull();
    expect(gain(helm, [{ ...hat, stats: effect }])).toBeNull();
  });
});

describe("what is not gear", () => {
  const drops = [
    item(1, "quest", {}, { classes: ["warrior", "mage"] }),
    item(2, "bag", {}, { classes: ["warrior", "mage"] }),
    item(3, "recipe", { use_1: "Teaches a thing." }, { classes: ["mage"] }),
    item(4, "head", { strength: 10 }),
  ];
  const rows = surveyLoot(drops, { class: "Warrior", weights });

  test("has the kind 'other' and no score", () => {
    expect(categoryOf("quest")).toBe("other");
    expect(categoryOf("mount")).toBe("other");
    expect(rowFor(rows, 1).score).toBe(0);
  });

  test("is usable by the classes it names and never suggested", () => {
    expect(rowFor(rows, 1).canUse).toBe(true);
    expect(rowFor(rows, 2).canUse).toBe(true);
    expect(rowFor(rows, 3).canUse).toBe(false);
    expect([1, 2, 3].map((id) => rowFor(rows, id).best)).toEqual([
      false,
      false,
      false,
    ]);
    expect([1, 2, 3].map((id) => rowFor(rows, id).tag)).toEqual([
      null,
      null,
      null,
    ]);
    expect(rowFor(rows, 4).best).toBe(true);
  });

  test("is not suggested even when its numbers would score", () => {
    const odd = surveyLoot([item(9, "other", { strength: 50 })], {
      class: "Warrior",
      weights,
    });

    expect(rowFor(odd, 9).best).toBe(false);
  });
});
