import type { ReactNode } from "react";

export interface IHintProps {
  /** The words always shown. */
  label: string;
  /** What the note says while the label is pointed at, focused or tapped. */
  children: ReactNode;
}
