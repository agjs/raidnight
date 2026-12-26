import { expect, test } from "bun:test";

import {
  professionIconStyle,
  professionSlot
} from "@/components/core/ProfessionIcon/ProfessionIcon.utils";

test("finds the slot, with the first for unknown names", () => {
  expect(professionSlot("Leatherworking")).toBe(5);
  expect(professionSlot("Juggling")).toBe(0);
});

test("styles the sprite for a size", () => {
  expect(professionIconStyle("Leatherworking", 24)).toEqual({
    width: 24,
    height: 24,
    backgroundPosition: `${String(100 / 3)}% ${String(100 / 3)}%`
  });
  expect(professionIconStyle("Alchemy", 16).backgroundPosition).toBe("0% 0%");
});
