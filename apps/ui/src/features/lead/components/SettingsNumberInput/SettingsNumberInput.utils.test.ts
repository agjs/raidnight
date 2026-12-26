import { describe, expect, test } from "bun:test";

import { parseNumberInput } from "@/features/lead/components/SettingsNumberInput/SettingsNumberInput.utils";

describe("parseNumberInput", () => {
  test("reads the typed number", () => {
    expect(parseNumberInput("42")).toBe(42);
    expect(parseNumberInput("")).toBe(0);
    expect(parseNumberInput("abc")).toBeNaN();
  });
});
