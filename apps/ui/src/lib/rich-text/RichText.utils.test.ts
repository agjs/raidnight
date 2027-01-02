import { describe, expect, test } from "bun:test";

import type { IRichTextDoc } from "@/lib/rich-text/RichText.types";
import { isBlankDoc, isSameDoc } from "@/lib/rich-text/RichText.utils";

const line = (
  text: string,
  marks?: { type: "bold" | "italic" }[]
): IRichTextDoc => ({
  type: "doc",
  content: [{ type: "paragraph", content: [{ marks, type: "text", text }] }]
});

const EMPTY: IRichTextDoc = { type: "doc", content: [{ type: "paragraph" }] };

describe("isBlankDoc", () => {
  test("nothing, an empty line and spaces are blank; any word is not", () => {
    expect(isBlankDoc(null)).toBe(true);
    expect(isBlankDoc(EMPTY)).toBe(true);
    expect(isBlankDoc(line("   "))).toBe(true);
    expect(isBlankDoc(line("  hi"))).toBe(false);
  });
});

describe("isSameDoc", () => {
  test("a document with nothing in it is the same as none", () => {
    expect(isSameDoc(EMPTY, null)).toBe(true);
    expect(isSameDoc(line("hi"), null)).toBe(false);
  });

  test("the order of marks does not count, the marks and the words do", () => {
    const both = line("hi", [{ type: "bold" }, { type: "italic" }]);

    expect(
      isSameDoc(both, line("hi", [{ type: "italic" }, { type: "bold" }]))
    ).toBe(true);
    expect(isSameDoc(both, line("hi"))).toBe(false);
    expect(isSameDoc(line("hi"), line("ho"))).toBe(false);
  });
});
