/**
 * One block of a document: a paragraph, or a bulleted or numbered list whose items hold further blocks.
 */
import { useRichTextBlockView } from "@/components/core/RichTextBlock/RichTextBlock.hooks";
import type { IRichTextBlockProps } from "@/components/core/RichTextBlock/RichTextBlock.types";
import { RichTextInline } from "@/components/core/RichTextInline/index";
import { keyedNodes } from "@/components/core/RichTextView/RichTextView.utils";

export function RichTextBlock({ block }: IRichTextBlockProps) {
  const view = useRichTextBlockView(block);

  if (view.kind === "paragraph") {
    const inlines = keyedNodes(view.inlines).map(({ key, node }) => (
      <RichTextInline key={key} inline={node} />
    ));

    return <p>{inlines}</p>;
  }

  const items = keyedNodes(view.items).map(({ key, node: children }) => {
    const childBlocks = keyedNodes(children).map(({ key: childKey, node }) => (
      <RichTextBlock key={childKey} block={node} />
    ));

    return <li key={key}>{childBlocks}</li>;
  });

  if (view.ordered) {
    return <ol>{items}</ol>;
  }

  return <ul>{items}</ul>;
}

export default RichTextBlock;
