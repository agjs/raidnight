import { expect, test } from "bun:test";

import { raidTargetPath } from "@/components/core/OpenRaidLink/OpenRaidLink.utils";

test("opens loot while reserves are open, else the line-up", () => {
  expect(raidTargetPath("r 1", true)).toBe("/raid/r%201/loot");
  expect(raidTargetPath("r 1", false)).toBe("/raid/r%201");
});
