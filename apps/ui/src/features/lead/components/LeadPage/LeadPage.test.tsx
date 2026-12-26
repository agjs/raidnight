import { describe, expect, test } from "bun:test";

import {
  describeSectionLine,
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
  test("sends a moved section to Organize, keeping the raid", () => {
    expect(redirectTarget("times", "r1")).toBe("/organize?raid=r1");
  });

  test("sends a moved section without a raid to Organize alone", () => {
    expect(redirectTarget("attendance", null)).toBe("/organize");
    expect(redirectTarget("priorities", "")).toBe("/organize");
  });

  test("sends the settings section to the settings page", () => {
    expect(redirectTarget("settings", null)).toBe("/settings");
  });

  test("stays on the page for the sections it owns", () => {
    expect(redirectTarget("rules", null)).toBeNull();
    expect(redirectTarget(undefined, null)).toBeNull();
  });
});

describe("describeSectionLine", () => {
  test("counts the roster in words for one player and in full otherwise", () => {
    expect(describeSectionLine("players", 1)).toBe("One player so far.");
    expect(describeSectionLine("players", 3)).toBe(
      "Everyone who raids here: 3 players."
    );
  });

  test("shows the section's own line for the other sections", () => {
    expect(describeSectionLine("rules", 3)).toBe("How this community raids.");
  });
});
