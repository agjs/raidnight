/** A mark on a piece of text: bold or italic. */
export interface IRichTextMark {
  type: "bold" | "italic";
}

export interface IRichTextMarksProps {
  text: string;
  marks: IRichTextMark[];
}

/** The mark applied last, which wraps all the others, and the marks applied before it. */
export interface IRichTextMarkSplit {
  outer: IRichTextMark["type"] | null;
  inner: IRichTextMark[];
}
