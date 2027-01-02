import type { RichTextInline as RichTextInlineNode } from "@/lib/rich-text/RichText.types";

import type { IRichTextInlineView } from "@/components/core/RichTextInline/RichTextInline.types";

export function useRichTextInlineView(
  inline: RichTextInlineNode
): IRichTextInlineView {
  if (inline.type === "hardBreak") {
    return { isBreak: true };
  }

  return { isBreak: false, text: inline.text, marks: inline.marks ?? [] };
}
