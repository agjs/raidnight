import type {
  RichTextBlock as RichTextBlockNode,
  RichTextInline as RichTextInlineNode
} from "@/lib/rich-text/RichText.types";

export interface IRichTextBlockProps {
  block: RichTextBlockNode;
}

/** A block already split into what it draws: a paragraph of text, or a list of items that each hold blocks. */
export type IRichTextBlockView =
  | { kind: "paragraph"; inlines: RichTextInlineNode[] }
  | { kind: "list"; ordered: boolean; items: RichTextBlockNode[][] };
