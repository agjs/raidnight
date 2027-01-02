import { cva } from "class-variance-authority";

/** The label: quiet text with a dotted line under it, the sign that it says more when pointed at or tapped. */
export const hintLabelVariants = cva(
  "cursor-help border-0 bg-transparent p-0 text-left font-[inherit] underline decoration-rule-strong decoration-dotted underline-offset-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg",
  {
    variants: {
      // its own quiet look, or the look of the sentence it sits in
      tone: {
        quiet:
          "text-[13px] leading-[1.4] text-muted hover:text-fg aria-expanded:text-fg",
        inherit: "text-[length:inherit] leading-[inherit] text-inherit"
      }
    },
    defaultVariants: { tone: "quiet" }
  }
);
