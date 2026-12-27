import { describe, expect, test } from "bun:test";

import {
  COPY,
  SECTION_HEADINGS
} from "@/features/lead/components/LeadPage/LeadPage.constants";
import {
  describeSectionLine,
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

describe("describeSectionLine", () => {
  test("counts the players", () => {
    expect(describeSectionLine("players", 1)).toBe(COPY.onePlayer);
    expect(describeSectionLine("players", 4)).toBe(
      `${COPY.playersPrefix} 4 ${COPY.playersSuffix}`
    );
  });

  test("gives no count while the list is loading", () => {
    expect(describeSectionLine("players", undefined)).toBe(COPY.playersLoading);
  });

  test("uses the fixed line elsewhere", () => {
    expect(describeSectionLine("rules", 4)).toBe(SECTION_HEADINGS.rules.line);
  });
});
