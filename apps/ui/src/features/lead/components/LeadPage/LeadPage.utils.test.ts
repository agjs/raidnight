import { describe, expect, test } from "bun:test";

import {
  redirectTarget,
  resolveSection
} from "@/features/lead/components/LeadPage/LeadPage.utils";

describe("resolveSection", () => {
  test("defaults to players", () => {
    expect(resolveSection("crafting")).toBe("crafting");
    expect(resolveSection("rules")).toBe("rules");
    expect(resolveSection("nope")).toBe("players");
    expect(resolveSection(undefined)).toBe("players");
  });
});

describe("redirectTarget", () => {
  test("sends moved sections to the raid they named, or the list of raids", () => {
    expect(redirectTarget("times", "a b")).toBe("/raid/a%20b?run=1");
    expect(redirectTarget("priorities", "")).toBe("/raid");
    expect(redirectTarget("attendance", null)).toBe("/raid");
  });

  test("sends settings away and keeps other pages", () => {
    expect(redirectTarget("settings", null)).toBe("/settings");
    expect(redirectTarget("rules", null)).toBeNull();
    expect(redirectTarget(undefined, null)).toBeNull();
  });
});
