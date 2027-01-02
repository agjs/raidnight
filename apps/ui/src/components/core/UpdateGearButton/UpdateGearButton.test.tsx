import { expect, test } from "bun:test";

import { gearHint } from "@/components/core/UpdateGearButton/UpdateGearButton.hooks";

test("the hint says when the gear was read and that it is read every day", () => {
  expect(gearHint("2026-12-31T12:30:00Z")).toMatch(
    /^Gear read .+ · \d\d:\d\d\. It is also read every day by itself\.$/
  );
});

test("gear that was never read has no hint", () => {
  expect(gearHint(null)).toBeUndefined();
  expect(gearHint(undefined)).toBeUndefined();
});
