import { describe, expect, test } from "bun:test";

import { COPY } from "@/components/core/RichTextEditor/RichTextEditor.constants";
import {
  emptyRichTextDoc,
  hasNode,
  isRichTextDoc
} from "@/components/core/RichTextEditor/RichTextEditor.utils";

describe("isRichTextDoc", () => {
  test("accepts a document read back from the editor", () => {
    expect(isRichTextDoc(emptyRichTextDoc())).toBe(true);
  });

  test("rejects anything that is not a document", () => {
    expect(isRichTextDoc(null)).toBe(false);
    expect(isRichTextDoc("doc")).toBe(false);
    expect(isRichTextDoc({ type: "paragraph" })).toBe(false);
  });
});

describe("hasNode", () => {
  test("is false for an empty slot", () => {
    expect(hasNode(null)).toBe(false);
    expect(hasNode(undefined)).toBe(false);
  });

  test("is true when an action is given", () => {
    expect(hasNode("Save")).toBe(true);
  });
});

describe("copy", () => {
  test("names the toolbar", () => {
    expect(COPY.toolbar).toBe("Text tools");
  });
});
