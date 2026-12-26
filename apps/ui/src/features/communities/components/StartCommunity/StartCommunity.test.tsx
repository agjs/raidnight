import { expect, test } from "bun:test";

import {
  cleanName,
  isNameLongEnough,
  slugOf
} from "@/features/communities/components/StartCommunity/StartCommunity.utils";

test("names are tidied before they are used", () => {
  expect(cleanName("  The   Late  Shift ")).toBe("The Late Shift");
});

test("an address drops accents, lower-cases and joins words with dashes", () => {
  expect(slugOf("Café Night!")).toBe("cafe-night");
  expect(slugOf("---")).toBe("");
});

test("a community needs a name of at least three characters", () => {
  expect(isNameLongEnough("ab")).toBe(false);
  expect(isNameLongEnough("abc")).toBe(true);
});
