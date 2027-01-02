/**
 * Text with its marks around it: the outermost mark wraps the rest, so the nesting follows the order they were set.
 */
import { useRichTextMarkSplit } from "@/components/core/RichTextMarks/RichTextMarks.hooks";
import type { IRichTextMarksProps } from "@/components/core/RichTextMarks/RichTextMarks.types";

export function RichTextMarks({ text, marks }: IRichTextMarksProps) {
  const split = useRichTextMarkSplit(marks);

  if (split.outer === null) {
    return <>{text}</>;
  }

  const inner = <RichTextMarks text={text} marks={split.inner} />;

  if (split.outer === "bold") {
    return <strong>{inner}</strong>;
  }

  return <em>{inner}</em>;
}

export default RichTextMarks;
