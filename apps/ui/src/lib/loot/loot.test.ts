import { expect, test } from "bun:test";

import type { ICharacter } from "@/lib/character/Character.types";
import {
  type LootRow,
  canEquip,
  cardLines,
  kindOf,
  rowsFor,
  rowsOf,
  scoreItem,
  surveyOf,
  tooltipLines
} from "@/lib/loot/loot";
import type {
  IItem,
  ILootSurvey,
  IRaidLoot,
  StatWeights
} from "@/lib/loot/loot.types";

/** The survey entry of one item; a missing one is a broken fixture, so it fails the test. */
const surveyEntry = (
  survey: Map<number, ILootSurvey>,
  id: number
): ILootSurvey => {
  const entry = survey.get(id);

  if (entry === undefined) {
    throw new Error(`no survey for item ${String(id)}`);
  }

  return entry;
};

/** The row of one item; a missing one is a broken fixture, so it fails the test. */
const rowEntry = (rows: LootRow[], id: number): LootRow => {
  const row = rows.find((r) => r.item.id === id);

  if (row === undefined) {
    throw new Error(`no row for item ${String(id)}`);
  }

  return row;
};

const warlock: ICharacter = {
  firstName: "Quill",
  surname: "A",
  region: "EU",
  faction: "Horde",
  cls: "Warlock",
  spec: "warlock/destruction",
  secondSpec: null
};
const item = (over: Partial<IItem>): IItem => ({
  id: 1,
  name: "Test",
  quality: "epic",
  slot: "chest",
  type: "cloth",
  ilvl: 70,
  classes: ["warlock"],
  bind: "bop",
  set: null,
  stats: {},
  level: 60,
  ...over
});
const weights: StatWeights = {
  Stamina: 1,
  SpellDamage: 2,
  Healing: 0.5,
  CritRating: 3
};

test("equip rules: class list and class-only limits", () => {
  expect(canEquip(item({}), "Warlock")).toBe(true);
  expect(canEquip(item({ classes: ["mage"] }), "Warlock")).toBe(false);
  expect(canEquip(item({ only: ["Mage"] }), "Warlock")).toBe(false);
});

test("spell power counts as damage and healing unless those are listed", () => {
  expect(scoreItem(item({ stats: { spell_power: 10 } }), weights)).toBe(
    10 * 2 + 10 * 0.5
  );
  expect(
    scoreItem(item({ stats: { spell_power: 10, spell_damage: 4 } }), weights)
  ).toBe(4 * 2 + 10 * 0.5);
});

test("kinds of item by slot", () => {
  expect(kindOf(item({ slot: "finger" }))).toBe("jewel");
  expect(kindOf(item({ slot: "token" }))).toBe("token");
  expect(kindOf(item({ slot: "mystery" }))).toBe("other");
});

test("the strongest piece per slot is suggested, and best in slot overrides the tag", () => {
  const items = [
    item({ id: 10, stats: { spell_damage: 30 } }),
    item({ id: 11, stats: { spell_damage: 29 } }),
    item({ id: 12, stats: { spell_damage: 5 } }),
    item({ id: 13, slot: "token", stats: {} }),
    item({ id: 14, classes: ["mage"], stats: { spell_damage: 99 } })
  ];
  const survey = surveyOf(items, warlock, weights, [11]);
  const loot: IRaidLoot = {
    raidId: "1",
    reservedBy: {},
    holds: {},
    sales: {},
    wornKnown: false,
    bestInSlot: { total: 1, inRaid: 1 },
    bosses: [
      {
        bossIndex: 0,
        bossName: "Boss",
        items: items.map((i) => ({ ...i, ...surveyEntry(survey, i.id) }))
      }
    ]
  };
  const rows = rowsOf(loot);
  const byId = (id: number) => rowEntry(rows, id);

  expect(byId(10).tag).toBe("Best chest");
  expect(byId(11).tag).toBe("Best in slot");
  expect(byId(11).bestInSlot).toBe(true);
  expect(byId(12).suggested).toBe(false);
  expect(byId(13).tag).toBe("Your tier token");
  expect(byId(14).canEquip).toBe(false);
  expect(rowsFor(rows, "bis").map((r) => r.item.id)).toEqual([11]);
  expect(rowsFor(rows, "usable")).toHaveLength(4);
});

test("tooltip lines follow the game layout", () => {
  const lines = tooltipLines(
    item({ stats: { stamina: 12, spell_power: 20, armor: 100 } }),
    "Chillhowl"
  );

  expect(lines[0]).toEqual({ kind: "gold", text: "Item Level 70" });
  expect(lines).toContainEqual({ kind: "plain", text: "+12 Stamina" });
  expect(lines).toContainEqual({
    kind: "green",
    text: "Equip: +20 Spell Power"
  });
  expect(lines.at(-1)).toEqual({ kind: "muted", text: "Drops from Chillhowl" });
});

test("a weapon with a stat penalty and no speed shows only the known values", () => {
  const blade = item({
    slot: "one-hand",
    type: "sword",
    stats: { stamina: -10, weapon_damage: "90 - 168 Damage" }
  });
  const lines = tooltipLines(blade, "Boss");

  expect(lines).toContainEqual({ kind: "plain", text: "-10 Stamina" });
  expect(lines).toContainEqual({
    kind: "split",
    left: "90 - 168 Damage",
    right: ""
  });
  expect(cardLines(blade).weapon).toBe("90 - 168 Damage");
  expect(cardLines(blade).stats).toEqual(["-10 Stamina"]);
});

test("a bag's tooltip names its kind and size, and has no stat lines", () => {
  const lines = tooltipLines(
    item({ slot: "bag", type: "18 slot", ilvl: 55, stats: {} }),
    "Onyxia"
  );

  expect(lines).toEqual([
    { kind: "gold", text: "Item Level 55" },
    { kind: "plain", text: "Binds when picked up" },
    { kind: "split", left: "Bag", right: "18 slot" },
    { kind: "plain", text: "Requires Level 60" },
    { kind: "muted", text: "Drops from Onyxia" }
  ]);
  expect(kindOf(item({ slot: "bag" }))).toBe("other");
});

test("a recipe's tooltip carries what it teaches, and the trash is written small", () => {
  const lines = tooltipLines(
    item({
      slot: "recipe",
      type: "engineering",
      stats: { use_1: "Teaches you how to make a Force Reactive Disk." },
      fromGroup: true
    }),
    "Trash"
  );

  expect(lines).toContainEqual({
    kind: "split",
    left: "Recipe",
    right: "Engineering"
  });
  expect(lines).toContainEqual({
    kind: "green",
    text: "Use: Teaches you how to make a Force Reactive Disk."
  });
  expect(lines.at(-1)).toEqual({ kind: "muted", text: "Drops from trash" });
});

test("an item only seen in a raid says so, and shows no kind it does not know", () => {
  const lines = tooltipLines(
    item({
      slot: "other",
      type: null,
      ilvl: null,
      bind: null,
      level: null,
      stats: {},
      quality: "unknown",
      seen: true
    }),
    "Chillhowl"
  );

  expect(lines).toEqual([
    { kind: "muted", text: "Seen in a raid, from Chillhowl" }
  ]);
});
