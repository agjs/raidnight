import { describe, expect, test } from "bun:test";

import {
  capitalise,
  isText,
  namesOrMore,
  oneOf
} from "@/lib/format/Text.utils";

describe("oneOf", () => {
  test("returns the matching option", () => {
    expect(oneOf(["a", "b"], "b", "letter")).toBe("b");
  });

  test("names what it did not know", () => {
    expect(() => oneOf(["a"], "z", "letter")).toThrow("unknown letter z");
  });
});

describe("isText", () => {
  test("is true only for a present, non-empty value", () => {
    expect([null, undefined, "", "x"].map((v) => isText(v))).toEqual([
      false,
      false,
      false,
      true
    ]);
  });
});

describe("capitalise", () => {
  test("raises the first letter and leaves empty text alone", () => {
    expect(capitalise("warrior")).toBe("Warrior");
    expect(capitalise("")).toBe("");
  });
});

describe("namesOrMore", () => {
  test("names up to three in full", () => {
    expect(namesOrMore([])).toBe("");
    expect(namesOrMore(["Ann"])).toBe("Ann");
    expect(namesOrMore(["Ann", "Bo", "Cy"])).toBe("Ann, Bo, Cy");
  });

  test("names three, then counts the rest", () => {
    expect(namesOrMore(["Ann", "Bo", "Cy", "Di"])).toBe(
      "Ann, Bo, Cy and 1 more"
    );
    expect(
      namesOrMore(["Ann", "Bo", "Cy", "Di", "Ed", "Flo", "Gus", "Hal"])
    ).toBe("Ann, Bo, Cy and 5 more");
  });
});
