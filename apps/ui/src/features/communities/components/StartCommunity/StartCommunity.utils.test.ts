import { describe, expect, test } from "bun:test";

import { MIN_NAME_LENGTH } from "@/features/communities/components/StartCommunity/StartCommunity.constants";
import {
  cleanName,
  isNameLongEnough,
  slugOf
} from "@/features/communities/components/StartCommunity/StartCommunity.utils";

describe("cleanName", () => {
  test("collapses spaces and trims", () => {
    expect(cleanName("  Night \t  Fall ")).toBe("Night Fall");
    expect(cleanName("   ")).toBe("");
  });
});

describe("slugOf", () => {
  test("removes accents and joins words with dashes", () => {
    expect(slugOf("Élite Gärd!")).toBe("elite-gard");
    expect(slugOf("!!!")).toBe("");
  });
});

describe("isNameLongEnough", () => {
  test("accepts names from the minimum length up", () => {
    expect(isNameLongEnough("a".repeat(MIN_NAME_LENGTH))).toBe(true);
    expect(isNameLongEnough("a".repeat(MIN_NAME_LENGTH - 1))).toBe(false);
  });
});
