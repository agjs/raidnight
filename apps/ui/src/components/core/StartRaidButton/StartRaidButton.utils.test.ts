import { expect, test } from "bun:test";

import { canStartRaid } from "@/components/core/StartRaidButton/StartRaidButton.utils";

test("only a signed-in leader starts a raid", () => {
  expect(canStartRaid({ signedIn: true, isLeader: true })).toBe(true);
  expect(canStartRaid({ signedIn: false, isLeader: true })).toBe(false);
  expect(canStartRaid({ signedIn: true, isLeader: false })).toBe(false);
  expect(canStartRaid(undefined)).toBe(false);
});
