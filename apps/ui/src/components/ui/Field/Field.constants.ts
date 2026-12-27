import { cva } from "class-variance-authority";

/** The old `.field`: a label wrapped round its text and its control. */
export const fieldVariants = cva(
  "flex min-w-0 flex-col gap-1.5 text-[13px] font-semibold text-muted"
);

/** A text box. `number` is the small right-aligned number box of one rule, its spin arrows hidden. */
export const inputVariants = cva("", {
  variants: {
    variant: {
      text: "min-h-[42px] max-w-[360px] rounded-app border border-rule-strong bg-page px-3 text-[15px] font-medium text-fg",
      number:
        "min-h-9 w-[68px] rounded-[8px] border border-rule bg-page px-2.5 text-right text-[14px] leading-[inherit] font-semibold text-fg tabular-nums [-moz-appearance:textfield] focus:border-brass focus:outline-none max-[640px]:min-h-10 [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none"
    }
  },
  defaultVariants: { variant: "text" }
});

/** The old `.field textarea`. */
export const textareaVariants = cva(
  "w-full resize-y rounded-[8px] border border-rule bg-page px-3 py-2.5 [font-family:inherit] text-[14.5px] leading-[1.45] [font-weight:inherit] text-fg focus:border-brass focus:outline-none"
);

/** The old `.field-hint`: the dim line under a control. */
export const fieldHintVariants = cva("text-[12.5px] font-medium text-dim");
