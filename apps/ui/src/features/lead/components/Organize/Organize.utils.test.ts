import { describe, expect, test } from "bun:test";

import {
  boldPart,
  currentTimeMs,
  isKnownClass,
  isKnownRole,
  noRaidChange,
  plainPart,
  raidStartMs,
  withKeys
} from "@/features/lead/components/Organize/Organize.utils";

describe("currentTimeMs", () => {
  test("reads the clock", () => {
    const before = Date.now();
    const value = currentTimeMs();

    expect(value).toBeGreaterThanOrEqual(before);
    expect(value).toBeLessThanOrEqual(Date.now());
  });
});

describe("raidStartMs", () => {
  test("reads date and time as local", () => {
    expect(raidStartMs("2026-03-03", "19:30")).toBe(
      new Date(2026, 2, 3, 19, 30).getTime()
    );
  });
});

describe("isKnownClass and isKnownRole", () => {
  test("accept only known values", () => {
    expect(isKnownClass("Druid")).toBe(true);
    expect(isKnownClass("druid")).toBe(false);
    expect(isKnownRole("healer")).toBe(true);
    expect(isKnownRole("out")).toBe(false);
  });
});

describe("plainPart and boldPart", () => {
  test("set the style", () => {
    expect(plainPart("a")).toEqual({ text: "a", isBold: false });
    expect(boldPart("a")).toEqual({ text: "a", isBold: true });
  });
});

describe("noRaidChange", () => {
  test("does nothing", () => {
    expect(() => {
      noRaidChange();
    }).not.toThrow();
  });
});

describe("withKeys", () => {
  test("keys parts by style and text, counting repeats", () => {
    const keys = withKeys([plainPart("a"), plainPart("a"), boldPart("a")]).map(
      (item) => item.key
    );

    expect(keys).toEqual(["plain:a#0", "plain:a#1", "bold:a#0"]);
  });
});
