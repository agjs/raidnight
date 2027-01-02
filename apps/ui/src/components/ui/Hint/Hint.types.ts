import type { ReactNode } from "react";

export interface IHintProps {
  /** The words always shown. */
  label: string;
  /** "inherit" when the label is a word inside a sentence and takes its size and colour; "chip" for a pill. */
  tone?: "quiet" | "inherit" | "chip";
  /** The heading of the note, in bold: the name of the thing it is about. */
  title?: string;
  /** What the note says while the label is pointed at, focused or tapped. */
  children: ReactNode;
}
