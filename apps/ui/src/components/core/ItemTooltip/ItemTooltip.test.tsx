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
