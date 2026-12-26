import { describe, expect, test } from "bun:test";

import { raidTargetPath } from "@/components/core/OpenRaidLink/OpenRaidLink.utils";

describe("raidTargetPath", () => {
  test("opens the loot tab while reserves are still open", () => {
    expect(raidTargetPath("r1", true)).toBe("/raid/r1/loot");
  });

  test("opens the line-up once nothing is left to pick", () => {
    expect(raidTargetPath("r1", false)).toBe("/raid/r1");
  });
});
