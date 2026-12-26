import { describe, expect, test } from "bun:test";

import {
  emptyStyleOf,
  fallbackNameOf
} from "@/features/lead/components/CraftItemIcon/CraftItemIcon.utils";

describe("fallbackNameOf", () => {
  test("prefers the item's craft, then the group's", () => {
    expect(fallbackNameOf("Cooking", "Enchanting")).toBe("Cooking");
    expect(fallbackNameOf(null, "Enchanting")).toBe("Enchanting");
    expect(fallbackNameOf(undefined, undefined)).toBeNull();
    expect(fallbackNameOf("", "Enchanting")).toBeNull();
  });
});

describe("emptyStyleOf", () => {
  test("makes a square", () => {
    expect(emptyStyleOf(20)).toEqual({ width: 20, height: 20 });
  });
});
