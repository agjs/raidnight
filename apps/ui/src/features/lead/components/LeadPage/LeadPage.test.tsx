import { describe, expect, test } from "bun:test";

import {
  redirectTarget,
  resolveSection
} from "@/features/lead/components/LeadPage/LeadPage.utils";

describe("resolveSection", () => {
  test("keeps the crafting and rules sections", () => {
    expect(resolveSection("crafting")).toBe("crafting");
    expect(resolveSection("rules")).toBe("rules");
  });

  test("falls back to the roster for anything else", () => {
    expect(resolveSection(undefined)).toBe("players");
    expect(resolveSection("settings")).toBe("players");
  });
});

describe("redirectTarget", () => {
  test("sends a moved section to the raid it named", () => {
    expect(redirectTarget("times", "r1")).toBe("/raid/r1?run=1");
  });

  test("sends a moved section without a raid to the list of raids", () => {
    expect(redirectTarget("attendance", null)).toBe("/raid");
    expect(redirectTarget("priorities", "")).toBe("/raid");
  });

  test("sends the settings section to the settings page", () => {
    expect(redirectTarget("settings", null)).toBe("/settings");
  });

  test("stays on the page for the sections it owns", () => {
    expect(redirectTarget("rules", null)).toBeNull();
    expect(redirectTarget(undefined, null)).toBeNull();
  });
});
