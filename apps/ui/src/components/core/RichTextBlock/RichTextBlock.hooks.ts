import type { RichTextBlock as RichTextBlockNode } from "@/lib/rich-text/RichText.types";

import type { IRichTextBlockView } from "@/components/core/RichTextBlock/RichTextBlock.types";

export function useRichTextBlockView(
  block: RichTextBlockNode
): IRichTextBlockView {
  if (block.type === "paragraph") {
    return { kind: "paragraph", inlines: block.content ?? [] };
  }

  return {
    kind: "list",
    ordered: block.type === "orderedList",
    items: block.content.map((item) => item.content)
  };
}
