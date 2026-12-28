import type { ReachAction } from "@/lib/reach/Reach.types";

/** The line as it is drawn: the reason, and the one button beside it when something fixes it. */
export interface IReachLineView {
  text: string;
  action: { kind: ReachAction; label: string; href: string } | null;
}
