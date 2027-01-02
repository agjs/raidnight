import { Editor } from "@tiptap/react";
import { describe, expect, test } from "bun:test";

import {
  emptyRichTextDoc,
  hasNode,
  isRichTextDoc,
  richTextExtensions,
  toolState
} from "@/components/core/RichTextEditor/RichTextEditor.utils";

describe("richTextEditor utils", () => {
  test("keeps only the marks and blocks a document uses", () => {
    const editor = new Editor({
      element: null,
      extensions: richTextExtensions("Write here", 100),
      content: emptyRichTextDoc()
    });
    const { nodes, marks } = editor.schema;

    expect(Object.keys(marks).sort()).toEqual(["bold", "italic"]);
    expect(Object.keys(nodes)).toContain("bulletList");
    expect(Object.keys(nodes)).toContain("orderedList");
    expect(Object.keys(nodes)).not.toContain("heading");
    expect(Object.keys(nodes)).not.toContain("codeBlock");

    editor.destroy();
  });

  test("recognises a document", () => {
    expect(isRichTextDoc(emptyRichTextDoc())).toBe(true);
    expect(isRichTextDoc(null)).toBe(false);
    expect(isRichTextDoc("doc")).toBe(false);
    expect(isRichTextDoc({ type: "doc" })).toBe(false);
    expect(isRichTextDoc({ type: "paragraph", content: [] })).toBe(false);
  });

  test("starts with one empty paragraph", () => {
    expect(emptyRichTextDoc()).toEqual({
      type: "doc",
      content: [{ type: "paragraph" }]
    });
  });

  test("has no tool state before the editor exists", () => {
    expect(toolState(null)).toBeNull();
  });

  test("reads the tool state of an editor", () => {
    const editor = new Editor({
      element: null,
      extensions: richTextExtensions("Write here", 100),
      content: emptyRichTextDoc()
    });

    expect(toolState(editor)).toEqual({
      bold: false,
      italic: false,
      bullets: false,
      numbers: false,
      canUndo: false,
      canRedo: false
    });

    editor.destroy();
  });

  test("tells a filled slot from an empty one", () => {
    expect(hasNode("Save")).toBe(true);
    expect(hasNode(null)).toBe(false);
    expect(hasNode(undefined)).toBe(false);
    expect(hasNode(false)).toBe(false);
  });
});
