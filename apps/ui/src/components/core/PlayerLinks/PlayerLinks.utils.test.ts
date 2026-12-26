import { expect, test } from "bun:test";

import {
  nameSeparator,
  playerLinkParts
} from "@/components/core/PlayerLinks/PlayerLinks.utils";

test("separates names with commas and a final and", () => {
  expect(nameSeparator(0, 3)).toBe("");
  expect(nameSeparator(1, 3)).toBe(", ");
  expect(nameSeparator(2, 3)).toBe(" and ");
});

test("builds one part per name", () => {
  expect(playerLinkParts(["A", "B"])).toEqual([
    { name: "A", separator: "" },
    { name: "B", separator: " and " }
  ]);
  expect(playerLinkParts([])).toEqual([]);
});
