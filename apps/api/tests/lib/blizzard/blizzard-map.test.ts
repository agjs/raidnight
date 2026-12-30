import { describe, expect, test } from "bun:test";
import { characterSlug } from "../../../src/clients/blizzard/blizzard-client";
import { IntegrationError } from "../../../src/clients/http/integration-errors";
import {
  matchItems,
  mappingSummary,
  parseEquipment,
  parseCompletedQuests,
  parseProfessions,
  tooltipOf,
} from "../../../src/lib/blizzard/blizzard-map";

const equipment = {
  equipped_items: [
    {
      item: { id: 1001 },
      slot: { type: "HEAD", name: "Head" },
      name: "Helm of Test",
      level: { value: 120 },
    },
    {
      item: { id: 9999 },
      slot: { type: "NECK", name: "Neck" },
      name: "Unknown Amulet",
      level: { value: 110 },
    },
    {
      item: { id: 1002 },
      slot: { type: "SHIRT", name: "Shirt" },
      name: "Shirt",
    },
    { slot: { type: "CHEST", name: "Chest" }, name: "no id" },
    { item: { id: 1003 }, slot: { type: "FINGER_1" }, name: "Ring" },
  ],
};

describe("Blizzard character slug", () => {
  test("name and surname, lower case, joined with a dash (Forever has no realms)", () => {
    expect(characterSlug("Brakk", "Ironbeard")).toBe("brakk-ironbeard");
    expect(characterSlug(" Vexa ", "Nightfall ")).toBe("vexa-nightfall");
  });
});

describe("equipment mapping", () => {
  test("gear slots are kept with lower-case slot keys; shirts and tabards are ignored, unreadable items are counted", () => {
    const parsed = parseEquipment(equipment);

    expect(parsed.items.map((i) => i.slot)).toEqual([
      "head",
      "neck",
      "finger_1",
    ]);
    expect(parsed.items[0]).toMatchObject({
      slot: "head",
      blizzardItemId: 1001,
      name: "Helm of Test",
      itemLevel: 120,
    });
    expect(parsed.skipped).toBe(1);
  });

  test("a missing equipped list is a bad response, not an empty set of gear", () => {
    expect(() => parseEquipment({ character: {} })).toThrow(IntegrationError);

    const thrown: unknown = (() => {
      try {
        parseEquipment(null);
      } catch (err) {
        return err;
      }

      return undefined;
    })();

    expect(thrown).toBeInstanceOf(IntegrationError);
    expect(thrown instanceof IntegrationError ? thrown.kind : null).toBe(
      "bad_response"
    );
  });

  test("ids we do not have are kept as unmatched rows, not dropped", () => {
    const rows = matchItems(parseEquipment(equipment).items, new Set([1001]));

    expect(rows.find((r) => r.slot === "head")).toMatchObject({
      matched: true,
      itemId: 1001,
    });
    expect(rows.find((r) => r.slot === "neck")).toMatchObject({
      matched: false,
      itemId: null,
      blizzardItemId: 9999,
    });
    expect(mappingSummary(rows)).toMatchObject({ total: 3, matched: 1 });
    expect(mappingSummary(rows).unmatched.map((r) => r.name)).toEqual([
      "Unknown Amulet",
      "Ring",
    ]);
  });
});

describe("how an item is worn", () => {
  test("Battle.net's own word for it is kept; an item that carries none has null", () => {
    const parsed = parseEquipment({
      equipped_items: [
        {
          item: { id: 1 },
          slot: { type: "MAIN_HAND" },
          name: "Great Axe",
          quality: { type: "EPIC", name: "Epic" },
          inventory_type: { type: "TWOHWEAPON", name: "Two-Hand" },
        },
        { item: { id: 2 }, slot: { type: "HEAD" }, name: "Helm" },
      ],
    });

    expect(parsed.items.map((item) => item.inventoryType)).toEqual([
      "TWOHWEAPON",
      null,
    ]);
  });
});

describe("professions mapping", () => {
  test("primaries and secondaries with the first tier's skill; unknown shapes give nothing", () => {
    const rows = parseProfessions({
      primaries: [
        {
          profession: { name: "Blacksmithing" },
          tiers: [
            {
              tier: { name: "Outland" },
              skill_points: 300,
              max_skill_points: 375,
            },
          ],
        },
      ],
      secondaries: [
        { profession: { name: "Cooking" }, tiers: [] },
        { tiers: [] },
      ],
    });

    expect(rows).toEqual([
      { name: "Blacksmithing", tier: "Outland", skill: 300, maxSkill: 375 },
      { name: "Cooking", tier: null, skill: null, maxSkill: null },
    ]);
    expect(parseProfessions({ nothing: true })).toEqual([]);
  });
});

test("an item's tooltip lines follow the game's order, in Blizzard's words", () => {
  const lines = tooltipOf({
    binding: { name: "Binds when picked up" },
    inventory_type: { name: "Head" },
    item_subclass: { name: "Leather" },
    armor: { display: { display_string: "171 Armor" } },
    stats: [
      { display: { display_string: "+25 Stamina" } },
      { is_equip_bonus: true, display: { display_string: "+11 Defense" } },
    ],
    enchantments: [{ display_string: "Enchanted: Stamina +5" }],
    requirements: { level: { display_string: "Requires Level 60" } },
    spells: [{ description: "Use: Roars." }],
    set: {
      display_string: "Grove (2/6)",
      effects: [
        { display_string: "Set: A", is_active: true },
        { display_string: "(3) Set: B" },
      ],
    },
  });

  expect(lines).toEqual([
    { kind: "plain", text: "Binds when picked up" },
    { kind: "split", left: "Head", right: "Leather" },
    { kind: "plain", text: "171 Armor" },
    { kind: "plain", text: "+25 Stamina" },
    { kind: "green", text: "Enchanted: Stamina +5" },
    { kind: "plain", text: "Requires Level 60" },
    { kind: "green", text: "Equip: +11 Defense" },
    { kind: "green", text: "Use: Roars." },
    { kind: "gold", text: "Grove (2/6)" },
    { kind: "green", text: "Set: A" },
    { kind: "dim", text: "(3) Set: B" },
  ]);
  expect(tooltipOf({})).toEqual([]);
});

describe("finished quests", () => {
  test("reads the ids and skips what has none", () => {
    expect(
      parseCompletedQuests({
        quests: [{ id: 6502, name: "Drakefire Amulet" }, { name: "no id" }],
      })
    ).toEqual(new Set([6502]));
    expect(parseCompletedQuests({ quests: [] })).toEqual(new Set());
  });

  test("an answer without a list is unknown, not nothing done", () => {
    expect(parseCompletedQuests({})).toBeNull();
    expect(parseCompletedQuests(null)).toBeNull();
  });
});
