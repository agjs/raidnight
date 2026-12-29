import { expect, test } from "bun:test";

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
