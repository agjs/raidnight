import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IItem } from "@/lib/loot/loot.types";

import { ItemTooltip } from "@/components/core/ItemTooltip/ItemTooltip";
import { QUALITY_COLOUR } from "@/components/core/ItemTooltip/ItemTooltip.constants";
import {
  isKnownQuality,
  itemColour,
  keyedItems
} from "@/components/core/ItemTooltip/ItemTooltip.utils";

test("every quality has a colour and unknown ones are recognised", () => {
  expect(QUALITY_COLOUR.epic).toBe("#c77dff");
  expect(isKnownQuality("rare")).toBe(true);
  expect(isKnownQuality("poor")).toBe(true);
  expect(isKnownQuality("artifact")).toBe(false);
});

test("an unknown quality falls back to the page's default colour", () => {
  expect(itemColour("artifact")).toBe("#f5f2e9");
  expect(itemColour("unknown")).toBe("#f5f2e9");
  expect(itemColour("poor")).toBe("#9d9d9d");
  expect(itemColour("legendary")).toBe("#ff9a3d");
});

test("repeated labels get distinct keys", () => {
  const keys = keyedItems(["a", "a", "b"], (value) => value).map(
    (row) => row.key
  );

  expect(keys).toEqual(["a#0", "a#1", "b#0"]);
});

const BLADE: IItem = {
  id: 1,
  name: "Test Blade",
  quality: "epic",
  slot: "main_hand",
  type: null,
  ilvl: null,
  classes: [],
  bind: null,
  set: null,
  stats: {},
  level: null,
  link: "https://items.example/item=1"
};

const tooltip = (item: IItem, pinned: boolean) =>
  renderToStaticMarkup(
    <ItemTooltip item={item} bossName='Boss' pinned={pinned} />
  ).replace(/ class="[^"]*"/g, "");

test("a pinned tooltip ends with one link to the item database, opened in a new tab", () => {
  expect(tooltip(BLADE, true)).toContain(
    '<a href="https://items.example/item=1" target="_blank" rel="noreferrer">Open in the item database</a>'
  );
});

test("a tooltip shown by hover cannot be reached, so it holds no link", () => {
  expect(tooltip(BLADE, false)).not.toContain("<a ");
});

test("an item without a link shows no action", () => {
  expect(tooltip({ ...BLADE, link: null }, true)).not.toContain("<a ");
});

test("the Forever wand shows its exact item, weapon details and stats before pinning", () => {
  const wand: IItem = {
    ...BLADE,
    id: 278226,
    name: "Wand of Forgotten Wails",
    slot: "ranged",
    type: "wand",
    ilvl: 70,
    level: 60,
    bind: "bop",
    classes: ["mage", "priest", "warlock"],
    stats: {
      weapon_damage: "119 - 223 Shadow Damage",
      weapon_speed: 2,
      weapon_dps: 85.5,
      intellect: 7,
      stamina: 5,
      spell_power: 14
    },
    link: "https://www.wowhead.com/forever/item=278226"
  };
  const html = tooltip(wand, false);

  expect(html).toContain("WoW: Forever · Item 278226");
  expect(html).toContain("Item Level 70");
  expect(html).toContain("Binds when picked up");
  expect(html).toContain(
    "<span>119 - 223 Shadow Damage</span><span>Speed 2.00</span>"
  );
  expect(html).toContain("(85.5 damage per second)");
  expect(html).toContain("+7 Intellect");
  expect(html).toContain("+5 Stamina");
  expect(html).toContain("Requires Level 60");
  expect(html).toContain("Equip: +14 Spell Power");
  expect(html).not.toContain("href=");
  expect(tooltip(wand, true)).toContain(
    'href="https://www.wowhead.com/forever/item=278226"'
  );
});

test("a tier token shows its class limits without guessing the reward's stats", () => {
  const html = tooltip(
    {
      ...BLADE,
      id: 279040,
      name: "Corrupted Boots of the Warden",
      slot: "token",
      only: ["Hunter", "Mage", "Druid"],
      link: null
    },
    false
  );

  expect(html).toContain("WoW: Forever · Item 279040");
  expect(html).toContain("<span>Token</span>");
  expect(html).toContain("Classes: Hunter, Mage, Druid");
  expect(html).not.toContain("Equip:");
});
