import type {
  IRichTextMark,
  IRichTextMarkSplit
} from "@/components/core/RichTextMarks/RichTextMarks.types";
import { splitOuterMark } from "@/components/core/RichTextMarks/RichTextMarks.utils";

export function useRichTextMarkSplit(
  marks: IRichTextMark[]
): IRichTextMarkSplit {
  return splitOuterMark(marks);
}
