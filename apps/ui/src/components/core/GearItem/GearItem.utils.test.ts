import { expect, test } from "bun:test";

import {
  gearTipRows,
  placeTip,
  qualityClass,
  slotLabel
} from "@/components/core/GearItem/GearItem.utils";

const row = { left: 100, right: 400, top: 100, bottom: 140 };
const viewport = { width: 1000, height: 800 };

test("names slots and quality classes", () => {
  expect(slotLabel("finger_1")).toBe("Ring");
  expect(slotLabel("tabard")).toBe("tabard");
  expect(qualityClass("Epic")).toBe("text-[#b672f5]");
  expect(qualityClass(null)).toBe("text-fg");
});

test("builds tooltip rows with stable unique keys", () => {
  expect(
    gearTipRows([
      { kind: "split", left: "Head", right: "Plate" },
      { kind: "gold", text: "A" },
      { kind: "gold", text: "A" }
    ])
  ).toEqual([
    { key: "split|Head|Plate#0", kind: "split", left: "Head", right: "Plate" },
    { key: "gold|A#0", kind: "line", className: "text-brass", text: "A" },
    { key: "gold|A#1", kind: "line", className: "text-brass", text: "A" }
  ]);
  expect(gearTipRows([])).toEqual([]);
});

test("places the tip under the row or beside the pointer", () => {
  expect(placeTip(row, null, 100, viewport)).toEqual({ left: 152, top: 144 });
  expect(placeTip(row, { x: 200, y: 200 }, 100, viewport)).toEqual({
    left: 218,
    top: 218
  });
});

test("flips the tip when it would leave the window", () => {
  expect(placeTip(row, { x: 900, y: 700 }, 100, viewport)).toEqual({
    left: 582,
    top: 588
  });

  const low = { left: 800, right: 950, top: 740, bottom: 780 };

  expect(placeTip(low, null, 100, viewport)).toEqual({ left: 650, top: 636 });
});

test("a flipped tip stays inside the window edge", () => {
  const small = { width: 200, height: 100 };

  expect(placeTip(row, { x: 50, y: 50 }, 200, small)).toEqual({
    left: 8,
    top: 8
  });
});
