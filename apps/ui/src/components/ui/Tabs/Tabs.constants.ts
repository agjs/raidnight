import { cva } from "class-variance-authority";

/**
 * The old `.tog`: a row of text tabs over a rule. `bar` is the row inside a raid bar, which draws the rule itself.
 * On a phone the row scrolls sideways instead of wrapping, and fades out at its right edge so a tab past it is not
 * mistaken for the end of the row.
 */
export const tabsVariants = cva(
  "flex [scrollbar-width:none] flex-wrap max-[640px]:flex-nowrap max-[640px]:gap-5 max-[640px]:overflow-x-auto max-[640px]:overflow-y-hidden max-[640px]:[mask-image:linear-gradient(to_right,#000_calc(100%-24px),transparent)] max-[640px]:pr-6 [&::-webkit-scrollbar]:hidden",
  {
    variants: {
      bar: {
        true: "m-0 gap-7 border-b-0 max-[760px]:gap-[18px]",
        false: "mb-[22px] gap-7 border-b border-rule"
      }
    },
    defaultVariants: { bar: false }
  }
);

/** One tab (the old `.tog > button` and `.tog > a`); `on` is the chosen one. */
export const tabVariants = cva(
  "-mb-px inline-flex min-h-11 cursor-pointer items-center gap-2 border-0 border-b-2 bg-transparent p-0 text-[15px] font-semibold no-underline max-[640px]:flex-none max-[640px]:whitespace-nowrap",
  {
    variants: {
      on: {
        true: "border-brass text-fg hover:text-fg",
        false:
          "border-transparent text-muted hover:border-rule-strong hover:text-fg"
      }
    },
    defaultVariants: { on: false }
  }
);

/** The old `.tog .count`: the number beside a tab's name. */
export const tabCountVariants = cva(
  "rounded-full bg-card-raised px-2 py-px text-[12px] font-bold text-fg-soft"
);
