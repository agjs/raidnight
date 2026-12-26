import { describe, expect, it } from "bun:test";

import {
  formatGold,
  textOrNull
} from "@/features/raid/components/LootRowList/LootItems.utils";

describe("loot item helpers", () => {
  it("writes gold with a thousands separator", () => {
    expect(formatGold(12500)).toBe("12,500g");
  });

  it("treats empty text as none", () => {
    expect(textOrNull("")).toBeNull();
    expect(textOrNull(undefined)).toBeNull();
    expect(textOrNull("Tank first")).toBe("Tank first");
  });
});
