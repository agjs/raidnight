/** A mark on a piece of text: bold or italic. */
export interface IRulesMark {
  type: "bold" | "italic";
}

export interface IRulesMarksProps {
  text: string;
  marks: IRulesMark[];
}

/** The mark applied last, which wraps all the others, and the marks applied before it. */
export interface IRulesMarkSplit {
  outer: IRulesMark["type"] | null;
  inner: IRulesMark[];
}
