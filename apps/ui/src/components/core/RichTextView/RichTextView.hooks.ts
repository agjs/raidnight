import type { IRichTextDoc } from "@/lib/rich-text/RichText.types";

/** The top-level blocks of the document, in the order they are written. */
export function useRichTextDocBlocks(
  doc: IRichTextDoc
): IRichTextDoc["content"] {
  return doc.content;
}
