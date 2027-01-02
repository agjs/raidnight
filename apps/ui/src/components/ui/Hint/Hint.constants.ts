import { cva } from "class-variance-authority";

/** The label: quiet text with a dotted line under it, the sign that it says more when pointed at or tapped. */
export const hintLabelVariants = cva(
  "cursor-help border-0 text-left font-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg",
  {
    variants: {
      // its own quiet look, or the look of the sentence it sits in
      tone: {
        quiet:
          "bg-transparent p-0 text-[13px] leading-[1.4] text-muted underline decoration-rule-strong decoration-dotted underline-offset-[3px] hover:text-fg aria-expanded:text-fg",
        inherit:
          "bg-transparent p-0 text-[length:inherit] leading-[inherit] text-inherit underline decoration-rule-strong decoration-dotted underline-offset-[3px]",
        // a name among names: a soft pill, lit while its note is open
        chip: "rounded-full bg-fg/[.07] px-2.5 py-[3px] text-[13px] leading-[1.4] text-fg-soft hover:bg-fg/[.13] hover:text-fg aria-expanded:bg-fg/[.13] aria-expanded:text-fg"
      }
    },
    defaultVariants: { tone: "quiet" }
  }
);
