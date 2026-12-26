import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { GearItem } from "@/components/core/GearItem/GearItem";
import type { GearEntry } from "@/components/core/GearItem/GearItem.types";
import {
  gearTipRows,
  placeTip,
  qualityClass,
  slotLabel
} from "@/components/core/GearItem/GearItem.utils";

const ROW = { left: 100, right: 400, top: 200, bottom: 240 };
const VIEWPORT = { width: 1000, height: 800 };

const ITEM: GearEntry = {
  slot: "main_hand",
  name: "Test Sword",
  quality: "epic",
  enchant: "Enchant Weapon - Crusader",
  icon: null,
  tip: [{ kind: "gold", text: "Item Level 120" }]
};

test("slots and qualities have their names and classes", () => {
  expect(slotLabel("finger_1")).toBe("Ring");
  expect(slotLabel("unknown_slot")).toBe("unknown_slot");
  expect(qualityClass("epic")).toBe("text-[#b672f5]");
  expect(qualityClass("Epic")).toBe("text-[#b672f5]");
  expect(qualityClass(null)).toBe("text-fg");
  expect(qualityClass("artifact")).toBe("");
});

test("the tooltip sits under the row, indented past the icon, with no pointer", () => {
  expect(placeTip(ROW, null, 100, VIEWPORT)).toEqual({ left: 152, top: 244 });
});

test("the tooltip follows the pointer", () => {
  expect(placeTip(ROW, { x: 300, y: 300 }, 100, VIEWPORT)).toEqual({
    left: 318,
    top: 318
  });
});

test("the tooltip flips to the left and up near the edges", () => {
  expect(placeTip(ROW, { x: 900, y: 790 }, 100, VIEWPORT)).toEqual({
    left: 582,
    top: 678
  });
});

test("tip lines keep their kinds and have distinct keys", () => {
  const rows = gearTipRows([
    { kind: "gold", text: "Same" },
    { kind: "dim", text: "Same" },
    { kind: "split", left: "Armor", right: "100" }
  ]);

  expect(rows.map((row) => row.key)).toEqual([
    "gold|Same#0",
    "dim|Same#0",
    "split|Armor|100#0"
  ]);
  expect(rows[1]).toEqual({
    key: "dim|Same#0",
    kind: "line",
    className: "text-dim",
    text: "Same"
  });
});

test("renders the item closed, with its slot and enchant", () => {
  const html = renderToStaticMarkup(<GearItem item={ITEM} />);

  expect(html).toContain('aria-expanded="false"');
  expect(html).toMatch(/<b class="[^"]*text-\[#b672f5\]">Test Sword<\/b>/);
  expect(html).toContain("Main hand");
  expect(html).toContain("Enchant Weapon - Crusader");
  expect(html).not.toContain("<img");
  expect(html).toContain(
    '<span class="size-10 flex-none rounded-lg bg-card-raised min-w-0"></span>'
  );
});
