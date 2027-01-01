/**
 * One piece of text in a paragraph, with its bold and italic marks, or a line break.
 */
import { useRichTextInlineView } from "@/components/core/RichTextInline/RichTextInline.hooks";
import type { IRichTextInlineProps } from "@/components/core/RichTextInline/RichTextInline.types";
import { RichTextMarks } from "@/components/core/RichTextMarks/index";

export function RichTextInline({ inline }: IRichTextInlineProps) {
  const view = useRichTextInlineView(inline);

  if (view.isBreak) {
    return <br />;
  }

  return (
    <span>
      <RichTextMarks text={view.text} marks={view.marks} />
    </span>
  );
}

export default RichTextInline;
