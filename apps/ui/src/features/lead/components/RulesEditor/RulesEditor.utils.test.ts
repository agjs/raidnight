import { Editor } from "@tiptap/react";
import { describe, expect, test } from "bun:test";

import {
  emptyRulesDoc,
  hasNode,
  isRulesDoc,
  rulesExtensions,
  toolState
} from "@/features/lead/components/RulesEditor/RulesEditor.utils";

describe("rulesEditor utils", () => {
  test("keeps only the marks and blocks the rules use", () => {
    const editor = new Editor({
      element: null,
      extensions: rulesExtensions(),
      content: emptyRulesDoc()
    });
    const { nodes, marks } = editor.schema;

    expect(Object.keys(marks).sort()).toEqual(["bold", "italic"]);
    expect(Object.keys(nodes)).toContain("bulletList");
    expect(Object.keys(nodes)).toContain("orderedList");
    expect(Object.keys(nodes)).not.toContain("heading");
    expect(Object.keys(nodes)).not.toContain("codeBlock");

    editor.destroy();
  });

  test("recognises a rules document", () => {
    expect(isRulesDoc(emptyRulesDoc())).toBe(true);
    expect(isRulesDoc(null)).toBe(false);
    expect(isRulesDoc("doc")).toBe(false);
    expect(isRulesDoc({ type: "doc" })).toBe(false);
    expect(isRulesDoc({ type: "paragraph", content: [] })).toBe(false);
  });

  test("starts with one empty paragraph", () => {
    expect(emptyRulesDoc()).toEqual({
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
      extensions: rulesExtensions(),
      content: emptyRulesDoc()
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
