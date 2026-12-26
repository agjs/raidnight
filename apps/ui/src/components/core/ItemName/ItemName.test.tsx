import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IItem } from "@/lib/loot/loot.types";

import { ItemName } from "@/components/core/ItemName/ItemName";

const ITEM: IItem = {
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
  icon: null
} satisfies IItem;

test("shows the name in its quality colour with the tooltip closed", () => {
  const html = renderToStaticMarkup(<ItemName item={ITEM} bossName='Boss' />);

  expect(html).toContain("cursor-help");
  expect(html).toContain("color:#c77dff");
  expect(html).toContain('aria-expanded="false"');
  expect(html).toContain(">Test Blade</button>");
});
