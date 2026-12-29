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
  test("sends moved sections to Organize, keeping the raid", () => {
    expect(redirectTarget("times", "a b")).toBe("/organize?raid=a%20b");
    expect(redirectTarget("priorities", "")).toBe("/organize");
    expect(redirectTarget("attendance", null)).toBe("/organize");
  });

  test("sends settings away and keeps other pages", () => {
    expect(redirectTarget("settings", null)).toBe("/settings");
    expect(redirectTarget("rules", null)).toBeNull();
    expect(redirectTarget(undefined, null)).toBeNull();
  });
});
