import type { ReactNode } from "react";

import { Placeholder } from "@tiptap/extensions";
import type { Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import type { IRulesDoc } from "@/features/lead/Lead.types";
import { COPY } from "@/features/lead/components/RulesEditor/RulesEditor.constants";
import type { IRulesToolState } from "@/features/lead/components/RulesEditor/RulesEditor.types";

/**
 * Only what the rules keep: every other feature of the kit is switched off.
 */
export function rulesExtensions() {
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
    Placeholder.configure({ placeholder: COPY.placeholder })
  ];
}

/** Whether a value read back from the editor is a rules document. */
export function isRulesDoc(value: unknown): value is IRulesDoc {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return "type" in value && value.type === "doc" && "content" in value;
}

/** A new rules document: one empty paragraph. */
export function emptyRulesDoc(): IRulesDoc {
  return { type: "doc", content: [{ type: "paragraph" }] };
}

/** Which tools are on right now; null before the editor exists. */
export function toolState(editor: Editor | null): IRulesToolState | null {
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
