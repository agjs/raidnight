import type { RichTextInline as RichTextInlineNode } from "@/lib/rich-text/RichText.types";

import type { IRichTextMark } from "@/components/core/RichTextMarks/RichTextMarks.types";

export interface IRichTextInlineProps {
  inline: RichTextInlineNode;
}

/** A line break, or a piece of text with the marks it carries. */
export type IRichTextInlineView =
  { isBreak: true } | { isBreak: false; text: string; marks: IRichTextMark[] };
