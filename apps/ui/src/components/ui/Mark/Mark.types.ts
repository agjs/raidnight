import type { ReactNode } from "react";

/** The colour of the dot: good, red or neutral. Empty means the plain mark. */
export type MarkTone = "g" | "r" | "n" | "";

export interface IMarkProps {
  tone?: MarkTone;
  children: ReactNode;
}
