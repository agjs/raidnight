import { describe, expect, test } from "bun:test";

import {
  freedText,
  isValidPrice,
  submitLabel
} from "@/features/raid/components/SaleDialog/SaleDialog.utils";

describe("isValidPrice", () => {
  test("wants a whole number of at least one", () => {
    expect(isValidPrice(1)).toBe(true);
    expect(isValidPrice(0)).toBe(false);
    expect(isValidPrice(1.5)).toBe(false);
    expect(isValidPrice(Number.NaN)).toBe(false);
  });
});

describe("submitLabel", () => {
  test("adds the price once it is valid", () => {
    expect(submitLabel(0)).toBe("Ask the raid");
    expect(submitLabel(1500)).toBe("Ask the raid: sell for 1,500g");
  });
});

describe("freedText", () => {
  test("counts the freed reserves", () => {
    expect(freedText(0)).toBe("");
    expect(freedText(1)).toBe(" (1 reserve is freed)");
    expect(freedText(3)).toBe(" (3 reserves are freed)");
  });
});
