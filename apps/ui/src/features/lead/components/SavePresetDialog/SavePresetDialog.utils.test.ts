import { describe, expect, test } from "bun:test";

import { isPresetNameUsable } from "@/features/lead/components/SavePresetDialog/SavePresetDialog.utils";

describe("isPresetNameUsable", () => {
  test("refuses an empty or blank name", () => {
    expect(isPresetNameUsable("")).toBe(false);
    expect(isPresetNameUsable("   ")).toBe(false);
    expect(isPresetNameUsable(" Progress ")).toBe(true);
  });
});
