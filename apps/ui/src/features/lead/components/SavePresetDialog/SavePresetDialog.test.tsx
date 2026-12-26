import { describe, expect, test } from "bun:test";

import { isPresetNameUsable } from "@/features/lead/components/SavePresetDialog/SavePresetDialog.utils";

describe("isPresetNameUsable", () => {
  test("accepts a name with letters", () => {
    expect(isPresetNameUsable("Pumpers")).toBe(true);
  });

  test("rejects an empty name", () => {
    expect(isPresetNameUsable("")).toBe(false);
  });

  test("rejects a name that is only spaces", () => {
    expect(isPresetNameUsable("   ")).toBe(false);
  });
});
