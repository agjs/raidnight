import type { ReactNode } from "react";

import { CharacterCount, Placeholder } from "@tiptap/extensions";
import type { Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import type { IRichTextDoc } from "@/lib/rich-text/RichText.types";

import type { IRichTextToolState } from "@/components/core/RichTextEditor/RichTextEditor.types";

/**
 * Only what a document keeps: every other feature of the kit is switched off.
 */
export function richTextExtensions(placeholder: string, maxLength: number) {
  return [
    StarterKit.configure({
      heading: false,
      blockquote: false,
      codeBlock: false,
      code: false,
      strike: false,
      horizontalRule: false,
      link: false,
      underline: false
    }),
    Placeholder.configure({ placeholder }),
    CharacterCount.configure({ limit: maxLength })
  ];
}

/** Whether a value read back from the editor is a document. */
export function isRichTextDoc(value: unknown): value is IRichTextDoc {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return "type" in value && value.type === "doc" && "content" in value;
}

/** A new document: one empty paragraph. */
export function emptyRichTextDoc(): IRichTextDoc {
  return { type: "doc", content: [{ type: "paragraph" }] };
}

/** Which tools are on right now; null before the editor exists. */
export function toolState(editor: Editor | null): IRichTextToolState | null {
  if (editor === null) {
    return null;
  }

  return {
    bold: editor.isActive("bold"),
    italic: editor.isActive("italic"),
    bullets: editor.isActive("bulletList"),
    numbers: editor.isActive("orderedList"),
    canUndo: editor.can().undo(),
    canRedo: editor.can().redo()
  };
}

/** Whether a slot was filled, so an empty foot is left out of the page. */
export function hasNode(node: ReactNode): boolean {
  return Boolean(node);
}
