/**
 * A document shown as text. Built from the document's own tree, so nothing stored is ever used as HTML.
 */
import { PROSE_CLASS } from "@/lib/rich-text/RichText.constants";

import { RichTextBlock } from "@/components/core/RichTextBlock/index";
import { useRichTextDocBlocks } from "@/components/core/RichTextView/RichTextView.hooks";
import type { IRichTextViewProps } from "@/components/core/RichTextView/RichTextView.types";
import { keyedNodes } from "@/components/core/RichTextView/RichTextView.utils";

export function RichTextView({ doc }: IRichTextViewProps) {
  const blocks = useRichTextDocBlocks(doc);
  const items = keyedNodes(blocks).map(({ key, node }) => (
    <RichTextBlock key={key} block={node} />
  ));

  return <div className={PROSE_CLASS}>{items}</div>;
}

export default RichTextView;
