/** The label: quiet text with a dotted line under it, the sign that it says more when pointed at or tapped. */
export const HINT_LABEL =
  "cursor-help border-0 bg-transparent p-0 text-left font-[inherit] text-[13px] leading-[1.4] text-muted underline decoration-rule-strong decoration-dotted underline-offset-[3px] hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg aria-expanded:text-fg";

/** The note: a small raised panel under the nearest positioned parent of the hint, across that parent's width. */
export const HINT_NOTE =
  "absolute inset-x-0 top-full z-30 mt-1.5 rounded-[10px] border border-rule bg-panel px-3 py-2 text-left text-[13px] leading-[1.45] text-fg-soft shadow-[0_12px_32px_rgba(0,0,0,.45)] [&_b]:text-fg";
